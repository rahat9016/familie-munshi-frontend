"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { CurrencyPickerProps } from "./types";
import { currencyCodes, currencyName } from "./utils/salesContractData";

/** Click the currency code → search and pick any ISO 4217 currency. */
export default function CurrencyPicker({ value, onChange }: CurrencyPickerProps) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const all = useMemo(() => currencyCodes().map((code) => ({ code, name: currencyName(code) })), []);
  const term = q.trim().toLowerCase();
  const shown = term ? all.filter((c) => c.code.toLowerCase().includes(term) || c.name.toLowerCase().includes(term)) : all;

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQ("");
      }}
    >
      <PopoverTrigger
        aria-label="Currency"
        title="Change currency"
        className="cursor-pointer rounded px-1 text-primary underline decoration-dotted underline-offset-2 hover:bg-primary/5"
      >
        {value}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 bg-white p-2">
        <div className="relative mb-1.5">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-secondary-gary" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search currency…"
            aria-label="Search currency"
            className="h-8 w-full rounded-md border border-light-dark pl-7 pr-2 text-xs outline-none focus:border-primary"
          />
        </div>
        <div role="listbox" aria-label="Currencies" className="max-h-64 overflow-y-auto">
          {shown.map((c) => (
            <button
              key={c.code}
              type="button"
              role="option"
              aria-selected={c.code === value}
              onClick={() => {
                onChange(c.code);
                setOpen(false);
                setQ("");
              }}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-left text-sm hover:bg-light",
                c.code === value && "bg-primary/10 font-semibold text-primary"
              )}
            >
              <span className="w-10 shrink-0 font-mono text-xs">{c.code}</span>
              <span className="truncate text-xs text-secondary-gary">{c.name}</span>
            </button>
          ))}
          {!shown.length && <p className="px-1 py-1 text-xs text-secondary-gary">No match.</p>}
        </div>
      </PopoverContent>
    </Popover>
  );
}
