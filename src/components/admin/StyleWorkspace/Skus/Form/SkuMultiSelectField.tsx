"use client";

import { Checkbox } from "@/src/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { ChevronDown } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import { SkuCreateFormType } from "../Schema";

/** Dropdown with checkboxes; nothing ticked means "All". */
export default function SkuMultiSelectField({
  name,
  label,
  options,
}: {
  name: "sizes" | "colorways";
  label: string;
  options: string[];
}) {
  const { control } = useFormContext<SkuCreateFormType>();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const value = field.value ?? [];
        return (
          <Popover modal>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label={label}
                className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-light-dark bg-light px-3 py-2 text-left text-sm"
              >
                <span className={cn(value.length ? "text-secondary" : "text-secondary-gary")}>
                  {options.filter((o) => value.includes(o)).join(", ") || "All"}
                </span>
                <ChevronDown className="size-4 shrink-0 text-secondary-gary" />
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="max-h-64 w-(--radix-popover-trigger-width) overflow-y-auto bg-white p-1"
            >
              {options.map((o) => (
                <label
                  key={o}
                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-2 text-sm text-secondary hover:bg-light"
                >
                  <Checkbox
                    checked={value.includes(o)}
                    onCheckedChange={(on) =>
                      field.onChange(on ? [...value, o] : value.filter((v) => v !== o))
                    }
                  />
                  {o}
                </label>
              ))}
            </PopoverContent>
          </Popover>
        );
      }}
    />
  );
}
