"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { ChevronDown, Search } from "lucide-react";
import { useState } from "react";

interface SearchCheckSelectProps {
  value: string[];
  options: string[];
  /** aria-label of the trigger and title of the list, e.g. "Supplier". */
  label: string;
  placeholder?: string;
  onChange: (value: string[]) => void;
  /** "cell": plain text in a grid cell; "field": an input-like box in a form. */
  variant?: "cell" | "field";
  invalid?: boolean;
  /** Show this entry (e.g. "All") above the options: ticks / unticks every option. */
  allLabel?: string;
}

/**
 * Type to search, tick to pick: the ticked values show in the cell / field
 * as "A, B" (review of Inspection: supplier).
 */
export default function SearchCheckSelect({
  value,
  options,
  label,
  placeholder = "Select…",
  onChange,
  variant = "cell",
  invalid = false,
  allLabel,
}: SearchCheckSelectProps) {
  const [q, setQ] = useState("");
  // Keep ticked values selectable even if they left the list.
  const all = [...new Set([...value, ...options])];
  const term = q.trim().toLowerCase();
  const shown = term ? all.filter((o) => o.toLowerCase().includes(term)) : all;
  const toggle = (o: string) =>
    onChange(all.filter((x) => (x === o ? !value.includes(o) : value.includes(x))));

  return (
    <Popover onOpenChange={(open) => !open && setQ("")}>
      <PopoverTrigger
        aria-label={label}
        className={cn(
          "w-full cursor-pointer text-left [overflow-wrap:anywhere]",
          variant === "cell"
            ? "block min-h-6 rounded px-1 py-0.5 text-xs text-secondary hover:bg-light"
            : "flex min-h-10.5 items-center justify-between gap-2 rounded-md border bg-light px-3 py-2 text-sm text-secondary",
          variant === "field" && (invalid ? "border-red-500" : "border-input")
        )}
      >
        <span>{value.length ? value.join(", ") : <span className="text-secondary-gary">{variant === "cell" ? "—" : placeholder}</span>}</span>
        {variant === "field" && <ChevronDown className="size-4 shrink-0 text-secondary-gary" />}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 bg-white p-2">
        <div className="relative mb-1.5">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-secondary-gary" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${label.toLowerCase()}…`}
            aria-label={`Search ${label}`}
            className="h-8 w-full rounded-md border border-light-dark pl-7 pr-2 text-xs outline-none focus:border-primary"
          />
        </div>
        <div className="max-h-60 overflow-y-auto">
          {allLabel && options.length > 0 && !term && (
            <label className="flex cursor-pointer items-center gap-2 rounded border-b border-light-dark px-1 py-1 text-sm font-semibold hover:bg-light">
              <input
                type="checkbox"
                checked={options.every((o) => value.includes(o))}
                onChange={(e) => onChange(e.target.checked ? [...options] : [])}
                className="size-3.5 accent-primary"
              />
              {allLabel}
            </label>
          )}
          {shown.map((o) => (
            <label key={o} className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-light">
              <input
                type="checkbox"
                checked={value.includes(o)}
                onChange={() => toggle(o)}
                className="size-3.5 accent-primary"
              />
              {o}
            </label>
          ))}
          {!shown.length && <p className="px-1 py-1 text-xs text-secondary-gary">{all.length ? "No match." : "Nothing to pick yet."}</p>}
        </div>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="mt-1 w-full cursor-pointer rounded px-1 py-1 text-left text-xs font-semibold text-primary hover:bg-light"
          >
            Clear
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}

/** "A, B" ↔ ["A", "B"] for values stored as one text. */
export const splitPicked = (text: string) => text.split(",").map((s) => s.trim()).filter(Boolean);
export const joinPicked = (values: string[]) => values.join(", ");
