"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { ACTIVE_COLORWAYS } from "../../../data/mockWorkspaceData";
import { SUPPLIER_OPTIONS } from "../../../Samples/utils/sampleFormData";
import { toOptions } from "../../../utils/workspaceUtils";
import { InspectionFormType } from "../Schema";
import { InspectionFormProps } from "../types";

const L = "text-sm";

export default function InspectionForm({ onSubmit, onCancel, poOptions }: InspectionFormProps) {
  const methods = useFormContext<InspectionFormType>();
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <div>
        <InputLabel label="Inspection Date" required className={L} />
        <ControlledInputField name="date" type="datetime-local" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Inspected By" required className={L} />
        <ControlledInputField name="inspectedBy" className="bg-light" placeholder="Inspector name" />
      </div>
      <div>
        <InputLabel label="Supplier PO" required className={L} />
        <ControlledSelectField name="po" options={toOptions(poOptions)} placeholder="Select PO" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Colorway" required className={L} />
        <ControlledSelectField name="colorway" options={toOptions(ACTIVE_COLORWAYS)} placeholder="Select colorway" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Product Type" required className={L} />
        <ControlledSelectField name="productType" options={toOptions(["Final Goods", "Inline", "Pre-Production"])} className="bg-light" />
      </div>
      <div>
        <InputLabel label="Supplier" required className={L} />
        <ControlledSelectField name="supplier" options={SUPPLIER_OPTIONS} className="bg-light" />
      </div>
      <div>
        <InputLabel label="Inspection Batch" className={L} />
        <ControlledInputField name="batch" className="bg-light" />
      </div>
      <div className="flex items-end justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
