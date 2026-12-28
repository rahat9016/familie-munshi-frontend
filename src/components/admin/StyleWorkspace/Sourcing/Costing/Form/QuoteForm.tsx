"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSearchableSelectField from "@/src/components/shared/FromController/ControlledSearchableSelectField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { QUOTE_STATUSES } from "@/src/types/styleWorkspace";
import { useFormContext } from "react-hook-form";
import ChipMultiField from "../../../shared/ChipMultiField";
import { toOptions } from "../../../utils/workspaceUtils";
import { QuoteFormType } from "../Schema";
import { QuoteFormProps } from "../types";

const L = "text-sm";

export default function QuoteForm({
  onSubmit,
  onCancel,
  srOptions,
  supplierOptions,
  transportOptions,
  colorOptions,
  isPending = false,
}: QuoteFormProps) {
  const methods = useFormContext<QuoteFormType>();
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <InputLabel label="Supplier Request" required className={L} />
        <ControlledSelectField name="supplierRequest" options={toOptions(srOptions)} placeholder="Select supplier request" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Supplier" required className={L} />
        <ControlledSearchableSelectField
          name="supplier"
          options={supplierOptions}
          placeholder="Select supplier"
          searchPlaceholder="Search supplier..."
          emptyMessage="No supplier found."
          className="bg-light"
        />
      </div>
      <div>
        <InputLabel label="Quote Status" required className={L} />
        <ControlledSelectField name="quoteStatus" options={toOptions(QUOTE_STATUSES)} className="bg-light" />
      </div>
      <div>
        <InputLabel label="Offered Price (USD)" required className={L} />
        <ControlledInputField name="offeredPrice" type="number" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Transport Mode" className={L} />
        <ControlledSearchableSelectField
          name="transportMode"
          options={transportOptions}
          placeholder="Select transport mode"
          searchPlaceholder="Search transport mode..."
          emptyMessage="No transport mode found."
          className="bg-light"
        />
      </div>
      <div>
        <InputLabel label="Minimum Qty per Color" required className={L} />
        <ControlledInputField name="minQtyPerColor" type="number" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Minimum Qty per Order" required className={L} />
        <ControlledInputField name="minQtyPerOrder" type="number" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Planned Handover Date" className={L} />
        <ControlledInputField name="plannedHandoverDate" type="date" className="bg-light" />
      </div>
      <div className="sm:col-span-2">
        <InputLabel label="Colors" className={L} />
        <ChipMultiField name="colors" options={colorOptions} emptyText="The style has no active colorways." />
      </div>
      <div className="flex justify-end gap-3 sm:col-span-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <SubmitButton label="Save" isLoading={isPending} />
      </div>
    </form>
  );
}
