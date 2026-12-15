"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { Controller, useFormContext } from "react-hook-form";
import { SkuFormType } from "../Schema";

/**
 * Keeps the value as text: the shared select turns numeric-looking codes into
 * numbers, which would change colorways such as "0120" or "50E1".
 */
export default function SkuSelectField({
  name,
  label,
  options,
  onPick,
}: {
  name: "colorway" | "size";
  label: string;
  options: string[];
  /** Called just before the field changes. */
  onPick?: (value: string) => void;
}) {
  const { control } = useFormContext<SkuFormType>();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        // A colorway that is no longer active stays selectable for its own SKU.
        const all = field.value && !options.includes(field.value) ? [field.value, ...options] : options;
        return (
          <div>
            <Select
              value={field.value}
              onValueChange={(v) => {
                onPick?.(v);
                field.onChange(v);
              }}
            >
              <SelectTrigger aria-label={label} className="h-11! w-full bg-light shadow-none">
                <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {all.map((o) => (
                  <SelectItem key={o} value={o}>
                    {o}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {error && <p className="mt-1 pl-2 text-xs text-rose-500">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}
