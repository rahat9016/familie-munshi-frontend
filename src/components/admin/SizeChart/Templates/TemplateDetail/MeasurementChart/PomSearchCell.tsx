"use client";

import { Popover, PopoverAnchor, PopoverContent } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { IPom } from "@/src/types/sizeChart";
import { Search } from "lucide-react";
import { KeyboardEvent, useRef, useState } from "react";
import { PomSearchCellProps } from "../types";
import { exactPom, suggestPoms } from "../utils/pomSearch";

/**
 * POM cell of a new row. Type a code + Enter to fill the row from the POMs
 * library; while typing, matching and nearby (before / after) codes show.
 */
export default function PomSearchCell({ value, poms, onPick, onCustom }: PomSearchCellProps) {
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [missed, setMissed] = useState(false);

  const typed = draft.trim();
  const { matches, nearby } = suggestPoms(poms, typed);
  const options = [...matches, ...nearby];
  const canCustom = !!typed && !exactPom(poms, typed);

  const close = () => {
    setOpen(false);
    setActive(-1);
    setMissed(false);
  };

  const pick = (pom: IPom) => {
    onPick(pom);
    setDraft(pom.code);
    close();
  };

  const keepTyped = () => {
    onCustom(typed.slice(0, 20));
    close();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => Math.max(-1, Math.min(options.length - 1, i + step)));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = options[active] ?? exactPom(poms, typed);
      if (chosen) pick(chosen);
      else if (typed) {
        setOpen(true);
        setMissed(true);
      }
    } else if (e.key === "Escape") {
      setDraft(value);
      close();
    }
  };

  const item = (pom: IPom, index: number) => (
    <li key={pom.id}>
      <button
        type="button"
        data-testid="pom-option"
        onMouseDown={(e) => e.preventDefault()}
        onMouseEnter={() => setActive(index)}
        onClick={() => pick(pom)}
        className={cn(
          "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm",
          index === active ? "bg-light" : "hover:bg-light"
        )}
      >
        <span className="w-14 shrink-0 font-mono font-semibold text-primary">{pom.code}</span>
        <span className="truncate text-secondary">{pom.description}</span>
      </button>
    </li>
  );

  const heading = (text: string) => (
    <p className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-secondary-gary">
      {text}
    </p>
  );

  return (
    <Popover open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
      <PopoverAnchor asChild>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-secondary-gary/60" />
          <input
            ref={input}
            value={draft}
            maxLength={20}
            aria-label="POM number"
            placeholder="POM no. / search"
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setDraft(e.target.value);
              setOpen(true);
              setActive(-1);
              setMissed(false);
            }}
            onKeyDown={onKeyDown}
            onBlur={() => {
              // A typed code left without Enter stays as a custom code.
              if (typed !== value && canCustom) onCustom(typed.slice(0, 20));
              close();
            }}
            className="h-8 w-full min-w-0 rounded-md border border-transparent bg-transparent pl-7 pr-2 font-mono text-sm text-secondary outline-none placeholder:font-sans placeholder:text-secondary-gary/60 hover:border-light-dark focus:border-primary"
          />
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="max-h-80 w-96 overflow-y-auto bg-white p-1"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (e.target === input.current) e.preventDefault();
        }}
        data-testid="pom-suggestions"
      >
        {missed && (
          <p className="px-2 py-1.5 text-xs text-error" data-testid="pom-missed">
            No POM “{typed}” in the library. Pick a related one:
          </p>
        )}
        {matches.length > 0 && (
          <>
            {typed && heading("Matching")}
            <ul>{matches.map((p, i) => item(p, i))}</ul>
          </>
        )}
        {nearby.length > 0 && (
          <>
            {heading("Before / after")}
            <ul>{nearby.map((p, i) => item(p, matches.length + i))}</ul>
          </>
        )}
        {!options.length && <p className="px-2 py-3 text-sm text-secondary-gary">No POM found.</p>}
        {canCustom && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={keepTyped}
            className="mt-1 w-full rounded-md border-t border-light-dark px-2 py-1.5 text-left text-sm text-secondary-gary hover:bg-light"
          >
            Use “{typed}” without the library
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}
