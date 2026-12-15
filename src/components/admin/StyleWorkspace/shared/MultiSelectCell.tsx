"use client";

import { Checkbox } from "@/src/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { joinList, splitList } from "../utils/workspaceUtils";

/**
 * Table cell for several values kept as "a, b, c": click it to tick options.
 * The cell shows only the text, without any icon.
 */
export default function MultiSelectCell({
  value,
  options,
  label,
  onChange,
  accent = false,
}: {
  value: string;
  options: readonly string[];
  label: string;
  onChange: (value: string) => void;
  accent?: boolean;
}) {
  const picked = splitList(value);
  // Keep stored values that are no longer in the list.
  const all = [...options, ...picked.filter((p) => !options.includes(p))];
  const toggle = (option: string, on: boolean) =>
    onChange(joinList(all.filter((o) => (o === option ? on : picked.includes(o)))));

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${label}: ${value || "none"}`}
          className={cn(
            "min-h-8 w-full cursor-pointer rounded-md px-1 py-1.5 text-left text-xs hover:bg-light",
            !value ? "text-secondary-gary/60" : accent ? "text-primary" : "text-secondary"
          )}
        >
          {value ? joinList(picked) : "Select"}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="max-h-72 w-max min-w-40 max-w-80 overflow-y-auto border-light-dark bg-white p-1">
        {all.length === 0 && <p className="px-2 py-2 text-xs text-secondary-gary">No options for this style yet.</p>}
        {all.map((o) => (
          <label key={o} className="flex cursor-pointer items-center gap-2 rounded px-2 py-2 text-xs text-secondary hover:bg-light">
            <Checkbox checked={picked.includes(o)} onCheckedChange={(on) => toggle(o, on === true)} />
            {o}
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}
