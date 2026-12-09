"use client";

import { cn } from "@/src/lib/utils";
import { ChevronDown } from "lucide-react";
import StatusPill from "./StatusPill";

/**
 * Dropdown cell that always shows its full, wrapped value: the native select
 * sits invisibly on top of the text (a plain select cuts long options off).
 */
export default function SelectCell({
  value,
  options,
  label,
  onChange,
  clearable = true,
  pill = false,
}: {
  value: string;
  options: readonly string[];
  label: string;
  onChange: (value: string) => void;
  /** Offer "—" to empty the cell. */
  clearable?: boolean;
  /** Show the value as a coloured status badge. */
  pill?: boolean;
}) {
  return (
    <span className="relative flex min-h-8 items-start justify-between gap-1 rounded-md px-1 py-1.5 text-xs text-secondary hover:bg-light focus-within:ring-2 focus-within:ring-primary/30">
      {pill && value ? (
        <StatusPill value={value} />
      ) : (
        <span className={cn(!value && "text-secondary-gary/60")}>
          {value || "Select"}
        </span>
      )}
      <ChevronDown className="mt-0.5 size-3 shrink-0 text-secondary-gary" />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
      >
        {(clearable || !value) && <option value="">—</option>}
        {/* Keep a stored value that is no longer in the list. */}
        {value && !options.includes(value) && (
          <option value={value}>{value}</option>
        )}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </span>
  );
}
