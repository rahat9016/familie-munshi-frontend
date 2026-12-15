"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { SAMPLE_TYPES } from "@/src/types/styleWorkspace";
import { Loader2 } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { SELECTED_SIZES } from "../../data/mockWorkspaceData";
import ChipMultiField from "../../shared/ChipMultiField";
import { joinList, toOptions } from "../../utils/workspaceUtils";
import { SampleFormType } from "../Schema";
import { SampleFormProps } from "../types";
import {
  COLORS_SIZES_OPTIONS,
  SUPPLIER_OPTIONS,
  sampleName,
  sampleOverview,
} from "../utils/sampleFormData";

const L = "text-sm";

export default function SampleForm({
  onSubmit,
  onCancel,
  isPending = false,
  isEdit = false,
  articleId,
  colorwayOptions,
  sizeRangeOptions,
}: SampleFormProps) {
  const methods = useFormContext<SampleFormType>();
  const values = useWatch({ control: methods.control }) as Partial<SampleFormType>;
  const overview = sampleOverview(values);
  const preview = sampleName(
    values.type ?? "",
    articleId,
    values.supplier ?? "",
    (isEdit && values.colors?.length ? joinList(values.colors) : values.colors?.[0]) ?? "…"
  );

  const submit = (andNew: boolean) => methods.handleSubmit((d) => onSubmit(d, andNew));

  return (
    <form onSubmit={submit(false)} className="grid gap-5 md:grid-cols-[minmax(0,1fr)_15rem]">
      <div className="space-y-4">
        <div>
          <InputLabel label="Supplier" required className={L} />
          <ControlledSelectField name="supplier" options={SUPPLIER_OPTIONS} className="bg-light" />
        </div>
        <div>
          <InputLabel label="Sample" className={L} />
          <Input value={preview} readOnly disabled className="h-11 bg-light text-xs" />
        </div>
        <div>
          <InputLabel label="Type" required className={L} />
          <ControlledSelectField name="type" options={toOptions(SAMPLE_TYPES)} className="bg-light" />
        </div>
        <div>
          <InputLabel label="Alternate Size Range" className={L} />
          <ControlledSelectField
            name="alternateSizeRange"
            options={toOptions(sizeRangeOptions)}
            placeholder="Select size range"
            className="bg-light"
          />
        </div>
        <div>
          <InputLabel label="Colors / Sizes" className={L} />
          <ControlledSelectField name="colorsSizesMode" options={COLORS_SIZES_OPTIONS} className="bg-light" />
        </div>
        <div>
          <InputLabel label="Colors (active colorways)" required className={L} />
          {/* A sample can still hold a colorway that is not active any more. */}
          <ChipMultiField name="colors" options={[...new Set([...colorwayOptions, ...(values.colors ?? [])])]} />
        </div>
        {values.colorsSizesMode !== "Colors only" && (
          <div>
            <InputLabel label="Sizes (selected on Properties)" required className={L} />
            <ChipMultiField name="sizes" options={SELECTED_SIZES} />
          </div>
        )}
        <div>
          <InputLabel label="Quantity" required className={L} />
          <ControlledInputField name="quantity" type="number" className="bg-light" />
        </div>
      </div>

      <aside className="h-fit rounded-lg bg-light p-4 text-sm">
        <h3 className="mb-3 font-semibold text-secondary">Samples Overview</h3>
        {[
          ["Suppliers Selected", overview.suppliers],
          ["Colorways Selected", overview.colorways],
          ["Sizes Selected", overview.sizes],
          ["Samples to be Generated", isEdit ? 1 : overview.samples],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between py-1 text-secondary-gary">
            <span>{k}:</span>
            <b className="text-secondary">{v}</b>
          </div>
        ))}
      </aside>

      <div className="flex items-center justify-end gap-2 md:col-span-2">
        {!isEdit && (
          <Button type="button" variant="outline" disabled={isPending} onClick={submit(true)}>
            Save &amp; New
          </Button>
        )}
        <Button type="submit" disabled={isPending} className="bg-primary text-white hover:bg-primary/90">
          {isPending && <Loader2 className="size-4 animate-spin" />}
          Save
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
