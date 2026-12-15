"use client";

import InputLabel from "@/src/components/shared/InputLabel";
import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import { useFormContext, useWatch } from "react-hook-form";
import { SkuCreateFormType } from "../Schema";
import { SkuCreateFormProps } from "../types";
import { cellKey, selectedPairs, withoutExisting } from "../utils/skuFormData";
import SkuMatrixField from "./SkuMatrixField";
import SkuMultiSelectField from "./SkuMultiSelectField";

export default function SkuCreateForm({
  colorways,
  sizes,
  existing,
  onSubmit,
  onCancel,
}: SkuCreateFormProps) {
  const methods = useFormContext<SkuCreateFormType>();
  const values = useWatch({ control: methods.control });
  const pairs = selectedPairs(values as Partial<SkuCreateFormType>, colorways, sizes);
  const count = withoutExisting(pairs, existing).length;
  const submit = (andNew: boolean) => methods.handleSubmit((d) => onSubmit(d, andNew));

  // The matrix opens with whatever the two dropdowns had selected.
  const toggleMatrix = (on: boolean) => {
    if (on) methods.setValue("cells", withoutExisting(pairs, existing).map(cellKey));
    methods.clearErrors("cells");
    methods.setValue("useMatrix", on);
  };

  return (
    <form onSubmit={submit(false)} className="min-w-0 space-y-4">
      <label className="flex w-fit cursor-pointer items-center gap-3 text-sm font-semibold text-secondary">
        Use Matrix
        <Checkbox checked={!!values.useMatrix} onCheckedChange={(on) => toggleMatrix(on === true)} />
      </label>

      {values.useMatrix ? (
        <SkuMatrixField colorways={colorways} sizes={sizes} existing={existing} />
      ) : (
        <>
          <div>
            <InputLabel label="Size" className="text-sm" />
            <SkuMultiSelectField name="sizes" label="Size" options={sizes} />
          </div>
          <div>
            <InputLabel label="Colorway" className="text-sm" />
            <SkuMultiSelectField name="colorways" label="Colorway" options={colorways} />
          </div>
        </>
      )}

      <p className="text-xs text-secondary-gary">
        {count} new SKU(s) will be created
        {pairs.length > count && ` · ${pairs.length - count} already exist`}
      </p>

      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={submit(true)}>
          Save &amp; New
        </Button>
        <Button type="submit" className="bg-primary text-white hover:bg-primary/90">
          Save
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
