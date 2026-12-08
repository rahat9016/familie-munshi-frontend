"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { ArrowDownAZ, ArrowUpZA } from "lucide-react";

const NONE = "__none__";

export type SortDirection = "asc" | "desc";

export interface SortState<F extends string = string> {
  /** "" = original order. */
  field: F | "";
  direction: SortDirection;
}

interface SortSelectProps<F extends string> {
  value: SortState<F>;
  onChange: (next: SortState<F>) => void;
  options: readonly { value: F; label: string }[];
}

/**
 * Toolbar "Sort by" control: pick a column, flip A→Z / Z→A. Numbers inside
 * text sort naturally (2 before 10), so weights / counts compare correctly.
 */
export default function SortSelect<F extends string>({
  value,
  onChange,
  options,
}: SortSelectProps<F>) {
  const asc = value.direction === "asc";
  return (
    <div className="flex h-11 items-stretch overflow-hidden rounded-md border border-light-dark bg-white">
      <Select
        value={value.field || NONE}
        onValueChange={(v) =>
          onChange({ ...value, field: v === NONE ? "" : (v as F) })
        }
      >
        <SelectTrigger
          aria-label="Sort by"
          className="h-full! w-full min-w-44 rounded-none border-0 bg-white shadow-none focus-visible:ring-0 lg:w-52"
        >
          <span className="mr-1 text-secondary-gary">Sort:</span>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-80 bg-white">
          <SelectItem value={NONE}>Default order</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <button
        type="button"
        disabled={!value.field}
        onClick={() => onChange({ ...value, direction: asc ? "desc" : "asc" })}
        title={asc ? "Ascending — click for descending" : "Descending — click for ascending"}
        aria-label={asc ? "Sort ascending" : "Sort descending"}
        className="inline-flex w-11 shrink-0 items-center justify-center border-l border-light-dark text-secondary transition-colors hover:bg-light hover:text-primary disabled:opacity-40 disabled:hover:bg-transparent"
      >
        {asc ? <ArrowDownAZ className="size-4" /> : <ArrowUpZA className="size-4" />}
      </button>
    </div>
  );
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/** Stable sort by one field; blanks always go last. */
export const sortByField = <T, F extends keyof T & string>(
  items: T[],
  sort: SortState<F>
): T[] => {
  if (!sort.field) return items;
  const field = sort.field;
  const dir = sort.direction === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    const av = String(a[field] ?? "").trim();
    const bv = String(b[field] ?? "").trim();
    if (!av && !bv) return 0;
    if (!av) return 1;
    if (!bv) return -1;
    return collator.compare(av, bv) * dir;
  });
};
