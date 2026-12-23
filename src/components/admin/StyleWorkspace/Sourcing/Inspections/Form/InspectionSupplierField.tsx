"use client";

import { Controller, useFormContext } from "react-hook-form";
import SearchCheckSelect, { joinPicked, splitPicked } from "../../../shared/SearchCheckSelect";
import { InspectionFormType } from "../Schema";

/** Supplier: type to search, tick one or more; stored as "A, B". */
export default function InspectionSupplierField({ options }: { options: string[] }) {
  const { control } = useFormContext<InspectionFormType>();
  return (
    <Controller
      name="supplier"
      control={control}
      render={({ field, fieldState: { error } }) => (
        <>
          <SearchCheckSelect
            variant="field"
            label="Supplier"
            placeholder="Search and tick a supplier"
            value={splitPicked(field.value ?? "")}
            options={options}
            invalid={!!error}
            onChange={(v) => field.onChange(joinPicked(v))}
          />
          {error && <div className="mt-1 pl-2 text-xs text-rose-500">{error.message}</div>}
        </>
      )}
    />
  );
}
