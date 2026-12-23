"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import { Plus, Search } from "lucide-react";
import { ReactNode } from "react";

interface GridToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  searchLabel: string;
  /** Re-arrange menu: movable column keys in their current order. */
  order: string[];
  labels: Record<string, string>;
  onOrderChange: (order: string[]) => void;
  onOrderReset: () => void;
  createLabel: string;
  onCreate: () => void;
  /** Toolbar filter (e.g. "All divisions"), right of the New button. */
  filter?: ReactNode;
}

/**
 * Size chart list toolbar (review 20.12.26): search on the left; on the
 * right "Re-arrange: Columns", the New button and the list's filter.
 */
export default function GridToolbar({
  search,
  onSearchChange,
  searchPlaceholder,
  searchLabel,
  order,
  labels,
  onOrderChange,
  onOrderReset,
  createLabel,
  onCreate,
  filter,
}: GridToolbarProps) {
  return (
    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
      <label className="flex h-10 w-full max-w-sm items-center gap-2 rounded-md border border-light-dark bg-white px-2">
        <Search className="size-4 shrink-0 text-secondary-gary" />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchLabel}
          className="w-full bg-transparent text-sm outline-none"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <RearrangeMenu
          order={order}
          labels={labels}
          onChange={onOrderChange}
          onReset={onOrderReset}
        />
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex h-10 items-center gap-1 rounded-md bg-primary px-3 text-sm font-semibold text-white hover:bg-primary/90"
        >
          <Plus className="size-4" /> {createLabel}
        </button>
        {filter}
      </div>
    </div>
  );
}
