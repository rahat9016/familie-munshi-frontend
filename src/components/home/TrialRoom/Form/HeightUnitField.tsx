"use client";

import { Controller, useFormContext } from "react-hook-form";
import type { HeightFormType } from "../Schema";

const UNITS = [
  { value: "cm", label: "cm" },
  { value: "ft", label: "ft / in" },
] as const;

/** cm ↔ feet/inches switch. */
export default function HeightUnitField() {
  const { control } = useFormContext<HeightFormType>();
  return (
    <Controller
      name="unit"
      control={control}
      render={({ field }) => (
        <div role="radiogroup" aria-label="Height unit" className="inline-flex rounded-lg border border-border p-0.5">
          {UNITS.map((u) => (
            <button
              key={u.value}
              type="button"
              role="radio"
              aria-checked={field.value === u.value}
              onClick={() => field.onChange(u.value)}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                field.value === u.value ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              {u.label}
            </button>
          ))}
        </div>
      )}
    />
  );
}
