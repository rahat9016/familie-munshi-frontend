"use client";

import { cn } from "@/src/lib/utils";
import { Loader2, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { ArticleRouteParams } from "../utils/workspaceUtils";
import { SEARCH_SCOPES, SEARCH_TYPES, SearchHit, SearchScope, SearchType, STYLE_BOUND } from "./types";
import { useSearchHits } from "./useSearchHits";

function HitList({ type, text, scope, route, onOpen }: { type: SearchType; text: string; scope: SearchScope; route: ArticleRouteParams; onOpen: (hit: SearchHit) => void }) {
  const { hits, total, isLoading, isError } = useSearchHits(type, text, scope, route);
  const [active, setActive] = useState(0);
  const index = Math.min(active, Math.max(0, hits.length - 1));

  // The search box keeps the focus, so the list listens on the document.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setActive(Math.max(0, Math.min(hits.length - 1, index + (e.key === "ArrowDown" ? 1 : -1))));
      } else if (e.key === "Enter" && hits[index]) {
        e.preventDefault();
        onOpen(hits[index]);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hits, index, onOpen]);

  return (
    <div role="listbox" aria-label={`${type} results`} className="absolute left-0 top-10 z-30 max-h-80 w-full min-w-80 overflow-y-auto rounded-lg border border-light-dark bg-white py-1 shadow-lg">
      {isLoading ? (
        <p className="flex items-center justify-center gap-2 py-5 text-xs text-secondary-gary"><Loader2 className="size-4 animate-spin" /> Loading…</p>
      ) : isError ? (
        <p className="px-4 py-5 text-center text-xs text-rose-600">The list could not be loaded.</p>
      ) : hits.length === 0 ? (
        <p className="px-4 py-5 text-center text-xs text-secondary-gary">{text.trim() ? `No ${type} found for "${text.trim()}".` : `No ${type} yet.`}</p>
      ) : (
        hits.map((hit, i) => (
          <button
            key={hit.key}
            type="button"
            role="option"
            aria-selected={i === index}
            onMouseEnter={() => setActive(i)}
            onClick={() => onOpen(hit)}
            className={cn("flex w-full items-baseline justify-between gap-4 px-4 py-2 text-left", i === index && "bg-primary/5")}
          >
            <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-secondary">
              {hit.swatch !== undefined && (
                <span aria-hidden style={{ background: hit.swatch || undefined }} className={cn("size-4 shrink-0 self-center rounded-full border border-light-dark", !hit.swatch && "bg-light")} />
              )}
              {hit.title}
            </span>
            <span className="truncate text-xs text-secondary-gary">{hit.detail}</span>
          </button>
        ))
      )}
      {total > hits.length && <p className="border-t border-light-dark px-4 py-1.5 text-[11px] text-secondary-gary">First {hits.length} of {total}. Type more to narrow it down.</p>}
    </div>
  );
}

/** "Style ▾ [212632] in All 🔍" in the header of a style. */
export default function GlobalSearch({ route }: { route: ArticleRouteParams }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<SearchType>("Style");
  const [scope, setScope] = useState<SearchScope>("All");
  const [text, setText] = useState(route.articleId);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
  }, [open]);

  const start = () => {
    setOpen(true);
    input.current?.focus();
  };
  const openHit = (hit: SearchHit) => {
    setOpen(false);
    router.push(hit.href);
  };

  return (
    <div ref={box} onKeyDown={(e: KeyboardEvent) => e.key === "Escape" && setOpen(false)} className="relative">
      <div className="flex h-9 items-center overflow-hidden rounded-[6px] border border-light-dark bg-white focus-within:border-primary/50">
        <select
          aria-label="Search for"
          value={type}
          onChange={(e) => {
            setType(e.target.value as SearchType);
            setText("");
            start();
          }}
          className="h-full cursor-pointer border-r border-light-dark bg-primary/10 px-2 text-sm font-semibold text-primary outline-none"
        >
          {SEARCH_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <input
          ref={input}
          aria-label={`Search ${type}`}
          value={text}
          placeholder={type === "Color Specification" ? "e.g. 1015, 5978…" : `Search ${type}…`}
          onFocus={(e) => e.currentTarget.select()}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          className="h-full w-40 bg-transparent px-3 text-sm font-semibold text-secondary-dark outline-none placeholder:font-normal"
        />
        <span className="pl-1 text-xs text-secondary-gary">in</span>
        <select
          aria-label="Search in"
          value={STYLE_BOUND.includes(type) ? scope : "All"}
          disabled={!STYLE_BOUND.includes(type)}
          onChange={(e) => {
            setScope(e.target.value as SearchScope);
            start();
          }}
          className="h-full cursor-pointer bg-transparent px-2 text-sm font-semibold text-secondary-dark outline-none disabled:cursor-default"
        >
          {SEARCH_SCOPES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button type="button" title="Search" aria-label="Search" onClick={start} className="flex h-full w-10 items-center justify-center border-l border-light-dark text-secondary hover:text-primary">
          <Search className="size-4" />
        </button>
      </div>
      {open && <HitList key={`${type}-${text}`} type={type} text={text} scope={STYLE_BOUND.includes(type) ? scope : "All"} route={route} onOpen={openHit} />}
    </div>
  );
}
