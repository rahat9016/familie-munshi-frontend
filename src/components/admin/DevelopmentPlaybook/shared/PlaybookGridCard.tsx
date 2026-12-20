"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import SectionCard from "@/src/components/admin/StyleWorkspace/shared/SectionCard";
import { Plus, Search } from "lucide-react";
import { ReactNode } from "react";

export interface PlaybookGridCardProps {
  title: string;
  icon: ReactNode;
  search: string;
  onSearch: (value: string) => void;
  searchPlaceholder: string;
  /** "Re-arrange: Columns" menu (right corner, like Materials). */
  columnOrder: string[];
  columnLabels: Record<string, string>;
  onColumnOrder: (order: string[]) => void;
  onColumnReset: () => void;
  createLabel?: string;
  onCreate?: () => void;
  children: ReactNode;
}

/** Playbook list card: title, search, Re-arrange and Create over a grid. */
export default function PlaybookGridCard({
  title,
  icon,
  search,
  onSearch,
  searchPlaceholder,
  columnOrder,
  columnLabels,
  onColumnOrder,
  onColumnReset,
  createLabel = "Create",
  onCreate,
  children,
}: PlaybookGridCardProps) {
  return (
    <SectionCard
      title={
        <span className="flex items-center gap-2 [&>svg]:size-5 [&>svg]:text-primary">
          {icon}
          {title}
        </span>
      }
      actions={
        <>
          <label className="relative">
            <span className="sr-only">Search</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-secondary-gary" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-11 w-64 rounded-md border border-light-dark bg-light pr-3 pl-9 text-sm outline-none focus:border-primary"
            />
          </label>
          <RearrangeMenu
            order={columnOrder}
            labels={columnLabels}
            onChange={onColumnOrder}
            onReset={onColumnReset}
          />
          {onCreate && (
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex h-11 items-center gap-1 rounded-md bg-primary px-3 text-sm font-semibold text-white hover:bg-primary/90"
            >
              <Plus className="size-4" /> {createLabel}
            </button>
          )}
        </>
      }
    >
      {children}
    </SectionCard>
  );
}
