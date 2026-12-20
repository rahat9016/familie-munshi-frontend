"use client";

import { cn } from "@/src/lib/utils";
import { Plus, Search } from "lucide-react";
import { ReactNode } from "react";

interface DocumentsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  /** Re-arrange: Columns menu, left of the add button. */
  rearrange: ReactNode;
  addLabel: string;
  onAdd: () => void;
  /** Text on the left; the search box then sits in the middle. */
  title?: string;
}

/** Compact bar above a document grid: search · Re-arrange · + Add. */
export default function DocumentsToolbar({
  search,
  onSearchChange,
  searchPlaceholder,
  rearrange,
  addLabel,
  onAdd,
  title,
}: DocumentsToolbarProps) {
  const searchBox = (
    <label className="flex h-10 w-full max-w-sm items-center gap-2 rounded-md border border-light-dark bg-white px-2">
      <Search className="size-4 shrink-0 text-secondary-gary" />
      <input
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={searchPlaceholder}
        aria-label={searchPlaceholder}
        className="w-full bg-transparent text-sm outline-none"
      />
    </label>
  );

  return (
    <div
      className={cn(
        "mb-2 flex flex-wrap items-center gap-2",
        title ? "lg:grid lg:grid-cols-[1fr_auto_1fr]" : "justify-between"
      )}
    >
      {title && <h2 className="text-base font-semibold text-secondary">{title}</h2>}
      {title ? <div className="flex w-full justify-center lg:w-96">{searchBox}</div> : searchBox}
      <div className="flex items-center gap-2 lg:justify-self-end">
        {rearrange}
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex h-10 items-center gap-1 rounded-md bg-primary px-3 text-sm font-semibold text-white hover:bg-primary/90"
        >
          <Plus className="size-4" /> {addLabel}
        </button>
      </div>
    </div>
  );
}
