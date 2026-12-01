"use client";

import { cn } from "@/src/lib/utils";
import { Check } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";

/** string[] field rendered as toggle chips — for short option lists. */
export default function ChipMultiField({
  name,
  options,
  emptyText = "No options available",
}: {
  name: string;
  options: string[];
  emptyText?: string;
}) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const value: string[] = field.value ?? [];
        const toggle = (o: string) =>
          field.onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o]);
        return (
          <div>
            <div className="flex flex-wrap gap-1.5">
              {options.length === 0 && (
                <span className="text-xs text-secondary-gary">{emptyText}</span>
              )}
              {options.map((o) => {
                const on = value.includes(o);
                return (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(o)}
                    className={cn(
                      "inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition-colors",
                      on
                        ? "border-primary bg-primary text-white"
                        : "border-light-dark bg-light text-secondary hover:border-primary hover:text-primary"
                    )}
                  >
                    {on && <Check className="size-3" />}
                    {o}
                  </button>
                );
              })}
            </div>
            {error && <p className="mt-1 pl-2 text-xs text-rose-500">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}
