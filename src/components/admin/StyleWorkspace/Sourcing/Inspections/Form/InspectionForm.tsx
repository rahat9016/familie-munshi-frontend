"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { SUPPLIER_OPTIONS } from "../../../Samples/utils/sampleFormData";
import { toOptions } from "../../../utils/workspaceUtils";
import { InspectionFormType } from "../Schema";
import { InspectionFormProps } from "../types";
import { INSPECTION_STATES, PRODUCT_TYPES, TEST_RESULTS } from "../utils/inspectionFormData";

const L = "text-sm";

export default function InspectionForm({
  onSubmit,
  onCancel,
  poOptions,
  colorwayOptions,
  styleOptions,
  isEdit = false,
}: InspectionFormProps) {
  const methods = useFormContext<InspectionFormType>();
  // Keep a value from an older record selectable even if it left the lists.
  const withCurrent = (options: string[], name: "po" | "colorway") => {
    const current = methods.getValues(name);
    return toOptions(current && !options.includes(current) ? [current, ...options] : options);
  };
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      {styleOptions && (
        <div className="sm:col-span-2">
          <InputLabel label="Article" required className={L} />
          {isEdit ? (
            <p className="flex h-10.5 items-center rounded-md border border-input bg-light px-3 text-sm text-secondary">
              {methods.getValues("style")}
            </p>
          ) : (
            <ControlledSelectField
              name="style"
              options={toOptions(styleOptions)}
              placeholder="Select article"
              className="bg-light"
            />
          )}
        </div>
      )}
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
        <ControlledSelectField name="po" options={withCurrent(poOptions, "po")} placeholder="Select PO" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Colorway" required className={L} />
        <ControlledSelectField
          name="colorway"
          options={withCurrent(colorwayOptions, "colorway")}
          placeholder="Select colorway"
          className="bg-light"
        />
      </div>
      <div>
        <InputLabel label="Product Type" required className={L} />
        <ControlledSelectField name="productType" options={toOptions(PRODUCT_TYPES)} className="bg-light" />
      </div>
      <div>
        <InputLabel label="Branch" required className={L} />
        <ControlledInputField name="branch" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Supplier" required className={L} />
        <ControlledSelectField name="supplier" options={SUPPLIER_OPTIONS} className="bg-light" />
      </div>
      <div>
        <InputLabel label="Sizes" className={L} />
        <ControlledInputField name="sizes" className="bg-light" placeholder="S, M, L" />
      </div>
      <div>
        <InputLabel label="Inspection Batch" className={L} />
        <ControlledInputField name="batch" className="bg-light" />
      </div>
      {isEdit && (
        <>
          <div>
            <InputLabel label="State" required className={L} />
            <ControlledSelectField name="state" options={toOptions(INSPECTION_STATES)} className="bg-light" />
          </div>
          <div>
            <InputLabel label="Wash Test Result" className={L} />
            <ControlledSelectField name="washTest" options={toOptions(TEST_RESULTS)} placeholder="—" className="bg-light" />
          </div>
          <div>
            <InputLabel label="Optical Test Result" className={L} />
            <ControlledSelectField name="opticalTest" options={toOptions(TEST_RESULTS)} placeholder="—" className="bg-light" />
          </div>
          <div>
            <InputLabel label="MSMT Test Result" className={L} />
            <ControlledSelectField name="msmtTest" options={toOptions(TEST_RESULTS)} placeholder="—" className="bg-light" />
          </div>
        </>
      )}
      <div className="flex items-end justify-end gap-3 sm:col-span-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
