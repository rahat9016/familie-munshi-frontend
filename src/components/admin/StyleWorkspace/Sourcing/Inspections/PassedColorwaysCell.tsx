"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";

interface PassedColorwaysCellProps {
  value: string[];
  options: string[];
  label: string;
  onChange: (value: string[]) => void;
}

/** Passed Colorways (FGI): tick the batch's colorways; the cell lists them ("59D1, 89D1") with no arrow. */
export default function PassedColorwaysCell({ value, options, label, onChange }: PassedColorwaysCellProps) {
  // Keep ticked colorways selectable even if they left the batch.
  const all = [...new Set([...options, ...value])];
  const toggle = (c: string) =>
    onChange(all.filter((o) => (o === c ? !value.includes(c) : value.includes(o))));

  return (
    <Popover>
      <PopoverTrigger
        aria-label={label}
        className="block min-h-6 w-full cursor-pointer rounded px-1 py-0.5 text-left text-xs text-secondary hover:bg-light [overflow-wrap:anywhere]"
      >
        {value.length ? value.join(", ") : <span className="text-secondary-gary">—</span>}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-52 bg-white p-2">
        <p className="px-1 pb-1 text-xs font-semibold text-secondary">Passed colorways</p>
        <div className="max-h-60 overflow-y-auto">
          {all.map((c) => (
            <label key={c} className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-light">
              <input
                type="checkbox"
                checked={value.includes(c)}
                onChange={() => toggle(c)}
                className="size-3.5 accent-primary"
              />
              {c}
            </label>
          ))}
          {!all.length && <p className="px-1 py-1 text-xs text-secondary-gary">No colorways in this batch</p>}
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
