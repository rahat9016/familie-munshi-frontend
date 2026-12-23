"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { SkuFormType } from "../Schema";
import { SkuFormProps } from "../types";
import { skuName } from "../utils/skuFormData";
import SkuSelectField from "./SkuSelectField";

const L = "text-sm";

export default function SkuForm({ articleId, colorways, sizes, onSubmit, onCancel }: SkuFormProps) {
  const methods = useFormContext<SkuFormType>();

  // An untouched Style SKU name follows the colorway / size; a custom one stays.
  const follow = (change: Partial<SkuFormType>) => {
    const now = methods.getValues();
    if (now.styleSku === skuName(articleId, now))
      methods.setValue("styleSku", skuName(articleId, { ...now, ...change }));
  };

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <div>
        <InputLabel label="Colorway" required className={L} />
        <SkuSelectField
          name="colorway"
          label="Colorway"
          options={colorways}
          onPick={(colorway) => follow({ colorway })}
        />
      </div>
      <div>
        <InputLabel label="Size" required className={L} />
        <SkuSelectField name="size" label="Size" options={sizes} onPick={(size) => follow({ size })} />
      </div>
      <div>
        <InputLabel label="Total Order Qty (besides Supplier POs)" required className={L} />
        <ControlledInputField name="totalOrderQty" type="number" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Style SKU" required className={L} />
        <ControlledInputField name="styleSku" className="bg-light" />
      </div>
      <div className="flex justify-end gap-3 sm:col-span-2">
        <Button type="button" variant="outline" className="h-11" onClick={onCancel}>
          Cancel
        </Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
