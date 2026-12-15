"use client";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/src/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { IPom } from "@/src/types/sizeChart";
import { useState } from "react";

const CUSTOM = "custom:";

/** Every typed word must match; the "use what I typed" item always ranks last. */
const rank = (value: string, search: string) => {
  if (value.startsWith(CUSTOM)) return 0.01;
  const text = value.toLowerCase();
  return search.toLowerCase().split(/\s+/).every((word) => text.includes(word)) ? 1 : 0;
};

/** POM cell of a new row: search the library; picking fills code + description. */
export default function PomSearchCell({
  value,
  poms,
  onPick,
  onCustom,
}: {
  value: string;
  poms: IPom[];
  onPick: (pom: IPom) => void;
  /** Keep the typed code for a POM that isn't in the library. */
  onCustom: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const typed = query.trim();
  const choose = (fn: () => void) => {
    fn();
    setQuery("");
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`POM: ${value || "search"}`}
          className={cn(
            "h-8 w-full rounded-md px-2 text-left font-mono text-sm hover:bg-light",
            value ? "text-secondary" : "text-secondary-gary/60"
          )}
        >
          {value || "Search…"}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-96 bg-white p-0">
        <Command filter={rank}>
          <CommandInput value={query} onValueChange={setQuery} placeholder="POM number or description…" />
          <CommandList>
            <CommandEmpty>No POM found.</CommandEmpty>
            <CommandGroup>
              {poms
                .filter((p) => p.active)
                .map((p) => (
                  <CommandItem key={p.id} value={`${p.code} ${p.description}`} onSelect={() => choose(() => onPick(p))}>
                    <span className="w-14 shrink-0 font-mono font-semibold text-primary">{p.code}</span>
                    <span>{p.description}</span>
                  </CommandItem>
                ))}
              {typed && !poms.some((p) => p.code === typed) && (
                <CommandItem forceMount value={`${CUSTOM}${typed}`} onSelect={() => choose(() => onCustom(typed.slice(0, 20)))}>
                  Use “{typed}” without the library
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
