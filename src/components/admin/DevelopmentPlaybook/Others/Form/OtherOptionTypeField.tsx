"use client";

import { Input } from "@/src/components/ui/input";
import { cn } from "@/src/lib/utils";
import { Controller, useFormContext } from "react-hook-form";
import { OtherOptionFormType } from "../Schema";
import { OtherOptionTypeFieldProps } from "../types";

/** Free text with existing list names suggested — pick "Fit" or type a new one. */
export default function OtherOptionTypeField({
  suggestions,
}: OtherOptionTypeFieldProps) {
  const { control } = useFormContext<OtherOptionFormType>();

  return (
    <Controller
      name="type"
      control={control}
      render={({ field, fieldState: { error } }) => (
        <div>
          <Input
            {...field}
            list="other-option-types"
            autoComplete="off"
            placeholder="e.g. Fit, Neckline"
            className={cn("h-11 bg-light", error && "border-rose-500")}
          />
          <datalist id="other-option-types">
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          {error && (
            <p className="mt-1 pl-2 text-xs text-rose-500">{error.message}</p>
          )}
        </div>
      )}
    />
  );
}
