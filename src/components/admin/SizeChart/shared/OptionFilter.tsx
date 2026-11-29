"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";

const ALL = "__all__";

interface OptionFilterProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  allLabel: string;
  ariaLabel: string;
  /** Small, full-width trigger for a table's column-filter row. */
  compact?: boolean;
}

/** Toolbar dropdown filter; "" = all. */
export default function OptionFilter({
  value,
  onChange,
  options,
  allLabel,
  ariaLabel,
  compact = false,
}: OptionFilterProps) {
  return (
    <Select
      value={value || ALL}
      onValueChange={(v) => onChange(v === ALL ? "" : v)}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className={
          compact
            ? "h-8! w-full min-w-20 bg-white text-xs font-normal"
            : "h-11! w-full min-w-40 bg-white lg:w-44"
        }
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="bg-white">
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
