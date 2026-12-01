"use client";

import { Checkbox } from "@/src/components/ui/checkbox";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

/** Collapsible "All" checkbox group bound to a string[] field. */
export default function CheckListField({ name, label, options, defaultOpen = false }: { name: string; label: string; options: string[]; defaultOpen?: boolean }) {
  const { control } = useFormContext();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const value: string[] = field.value ?? [];
        const all = value.length === options.length;
        return (
          <div className="grid grid-cols-[9rem_minmax(0,1fr)] gap-2 text-sm">
            <span className="pt-0.5 font-medium text-secondary">{label}</span>
            <div>
              <div className="flex items-center gap-2">
                <button type="button" aria-label={open ? "Collapse" : "Expand"} onClick={() => setOpen(!open)} className="text-secondary-gary">
                  {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                </button>
                <label className="flex items-center gap-2">
                  <Checkbox checked={all ? true : value.length ? "indeterminate" : false} onCheckedChange={() => field.onChange(all ? [] : options)} />
                  All <span className="text-xs text-secondary-gary">({value.length}/{options.length})</span>
                </label>
              </div>
              {open && (
                <div className="mt-1 grid gap-1 pl-8">
                  {options.map((o) => (
                    <label key={o} className="flex items-center gap-2 text-secondary">
                      <Checkbox
                        checked={value.includes(o)}
                        onCheckedChange={(c) => field.onChange(c ? [...value, o] : value.filter((v) => v !== o))}
                      />
                      {o}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      }}
    />
  );
}
