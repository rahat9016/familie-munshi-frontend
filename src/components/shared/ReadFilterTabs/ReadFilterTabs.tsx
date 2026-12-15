"use client";

import { cn } from "@/src/lib/utils";
import { ReadFilter } from "@/src/types/common/common";

const FILTERS: { value: ReadFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
];

interface ReadFilterTabsProps {
  value: ReadFilter;
  onChange: (value: ReadFilter) => void;
  className?: string;
}

/** All / Unread / Read switch above a list. */
export default function ReadFilterTabs({ value, onChange, className }: ReadFilterTabsProps) {
  return (
    <div className={cn("flex gap-4 border-b border-light-dark", className)}>
      {FILTERS.map((f) => (
        <button
          key={f.value}
          type="button"
          aria-pressed={value === f.value}
          onClick={() => onChange(f.value)}
          className={cn(
            "-mb-px border-b-2 pb-2 text-sm font-medium",
            value === f.value
              ? "border-primary text-primary"
              : "border-transparent text-secondary-gary hover:text-secondary-dark"
          )}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
