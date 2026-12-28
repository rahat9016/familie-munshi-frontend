"use client";

import { Checkbox } from "@/src/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { ClassificationPickCellProps } from "../types";

const matches = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());

/**
 * Box of category-tree picks, shown as "a, b, c". Grouped boxes list the picks
 * of the row above as headers; each header's arrow opens what is under it.
 */
export default function ClassificationPickCell({
  label,
  groups,
  flat = false,
  value,
  nameOf,
  locked,
  loading,
  emptyHint,
  onChange,
}: ClassificationPickCellProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const text = value.map(nameOf).join(", ");

  if (locked) return <p className="px-2 py-2 text-secondary">{text || "–"}</p>;

  const picked = new Set(value.map((v) => v.id));
  const toggle = (id: string, on: boolean) => {
    const known = new Set(groups.flatMap((g) => g.options.map((o) => o.id)));
    // Tree order, with the current names; picks the tree no longer has stay at the end.
    const next = groups.flatMap((g) =>
      g.options.filter((o) => (o.id === id ? on : picked.has(o.id))).map((o) => ({ id: o.id, name: o.name, parentId: g.id }))
    );
    onChange([...next, ...value.filter((v) => !known.has(v.id))]);
  };

  const searching = query.trim().length > 0;
  const shown = groups
    .map((g) => ({ ...g, options: searching && !matches(g.title, query) ? g.options.filter((o) => matches(o.name, query)) : g.options }))
    .filter((g) => !searching || g.options.length > 0);
  // One header, or a search: open without a click.
  const isOpen = (id: string) => flat || searching || groups.length === 1 || open.has(id);
  const flip = (id: string) =>
    setOpen((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <Popover onOpenChange={(o) => !o && setQuery("")}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={loading}
          aria-label={`${label}: ${text || "none"}`}
          className={cn(
            "min-h-8 w-full cursor-pointer rounded-md px-1 py-1.5 text-left text-xs hover:bg-light disabled:cursor-wait",
            text ? "text-secondary" : "text-secondary-gary/60"
          )}
        >
          {loading ? "Loading categories…" : text || "Select"}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 border-light-dark bg-white p-0">
        <label className="flex items-center gap-2 border-b border-light-dark px-2.5 py-2">
          <Search className="size-3.5 shrink-0 text-secondary-gary" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            aria-label={`Search ${label}`}
            className="w-full bg-transparent text-xs text-secondary outline-none placeholder:text-secondary-gary/60"
          />
        </label>
        <div className="max-h-72 overflow-y-auto p-1">
          {groups.length === 0 && <p className="px-2 py-2 text-xs text-secondary-gary">{emptyHint}</p>}
          {groups.length > 0 && shown.length === 0 && <p className="px-2 py-2 text-xs text-secondary-gary">Nothing matches “{query.trim()}”.</p>}
          {shown.map((g) => {
            const count = g.options.filter((o) => picked.has(o.id)).length;
            const expanded = isOpen(g.id);
            return (
              <div key={g.id}>
                {!flat && (
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => flip(g.id)}
                    className="flex w-full items-center gap-1.5 rounded px-1.5 py-1.5 text-left text-xs font-semibold text-secondary-dark hover:bg-light"
                  >
                    <ChevronRight className={cn("size-3.5 shrink-0 transition-transform", expanded && "rotate-90")} />
                    <span className="min-w-0 flex-1 truncate">{g.title}</span>
                    {count > 0 && <span className="rounded-full bg-primary/10 px-1.5 text-[10px] text-primary">{count}</span>}
                  </button>
                )}
                {expanded &&
                  (g.options.length ? (
                    g.options.map((o) => (
                      <label
                        key={o.id}
                        className={cn("flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-xs text-secondary hover:bg-light", !flat && "pl-7")}
                      >
                        <Checkbox checked={picked.has(o.id)} onCheckedChange={(on) => toggle(o.id, on === true)} />
                        {o.name}
                      </label>
                    ))
                  ) : (
                    <p className={cn("px-2 py-1.5 text-xs text-secondary-gary/70", !flat && "pl-7")}>Nothing under it yet.</p>
                  ))}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
