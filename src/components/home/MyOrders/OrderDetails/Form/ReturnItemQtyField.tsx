"use client";

import { Input } from "@/src/components/ui/input";
import { useFormContext } from "react-hook-form";
import { ReturnFormType } from "../Schema";

/** Optional pieces of one picked item; once every item has one, the total Quantity follows. */
export default function ReturnItemQtyField({ index, max }: { index: number; max: number }) {
  const { register, getValues, setValue, formState } = useFormContext<ReturnFormType>();
  const error = formState.errors.items?.[index]?.qty?.message;
  const field = register(`items.${index}.qty`, {
    onChange: () => {
      const items = getValues("items");
      const qtys = items.map((i) => Number(i.qty) || 0);
      if (qtys.every((q) => q > 0)) setValue("qty", qtys.reduce((s, q) => s + q, 0));
    },
  });
  return (
    <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
      Qty
      <Input
        {...field}
        type="number"
        aria-label={`Item ${index + 1} quantity`}
        placeholder={`≤ ${max}`}
        error={error}
        showErrorMessage={!!error}
        className="h-8 w-20 bg-[#FBE3D6]"
      />
    </label>
  );
}
