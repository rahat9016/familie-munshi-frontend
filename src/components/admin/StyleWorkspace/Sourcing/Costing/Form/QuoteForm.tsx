"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { QUOTE_STATUSES } from "@/src/types/styleWorkspace";
import { useFormContext } from "react-hook-form";
import { ACTIVE_COLORWAYS } from "../../../data/mockWorkspaceData";
import ChipMultiField from "../../../shared/ChipMultiField";
import { toOptions } from "../../../utils/workspaceUtils";
import { SUPPLIER_OPTIONS } from "../../../Samples/utils/sampleFormData";
import { QuoteFormType } from "../Schema";
import { QuoteFormProps } from "../types";
import { TRANSPORT_MODES } from "../utils/costingUtils";

const L = "text-sm";

export default function QuoteForm({ onSubmit, onCancel, srOptions, isPending = false }: QuoteFormProps) {
  const methods = useFormContext<QuoteFormType>();
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <InputLabel label="Supplier Request" required className={L} />
        <ControlledSelectField name="supplierRequest" options={toOptions(srOptions)} placeholder="Select supplier request" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Supplier" required className={L} />
        <ControlledSelectField name="supplier" options={SUPPLIER_OPTIONS} className="bg-light" />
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
        <ControlledSelectField name="transportMode" options={toOptions(TRANSPORT_MODES)} className="bg-light" />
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
        <ChipMultiField name="colors" options={ACTIVE_COLORWAYS} />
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
