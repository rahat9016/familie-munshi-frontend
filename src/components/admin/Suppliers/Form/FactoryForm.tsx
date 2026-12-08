"use client";

import { ControlledCheckField } from "@/src/components/shared/FromController/ControlledCheckField";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { PAYMENT_TERMS, SUPPLIER_STATES } from "@/src/types/supplier";
import { useFormContext } from "react-hook-form";
import { toOptions } from "../../StyleWorkspace/utils/workspaceUtils";
import { FactoryFormType } from "../Schema";
import { FactoryFormProps } from "../types";

const L = "text-sm";

const Field = ({ label, name, type, required, placeholder }: { label: string; name: keyof FactoryFormType; type?: string; required?: boolean; placeholder?: string }) => (
  <div>
    <InputLabel label={label} required={required} className={L} />
    <ControlledInputField name={name} type={type} placeholder={placeholder} className="bg-light" />
  </div>
);

/** Create: Factory Name + Email. Edit: all list columns. */
export default function FactoryForm({ onSubmit, onCancel, isEdit = false }: FactoryFormProps) {
  const methods = useFormContext<FactoryFormType>();
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
      <div className={isEdit ? "grid gap-4 sm:grid-cols-2" : "space-y-4"}>
        <Field label="Factory Name" name="name" required />
        <Field label="Email" name="email" type="email" required />
        {isEdit && (
          <>
            <Field label="Contact Number" name="contactNumber" />
            <div>
              <InputLabel label="State" className={L} />
              <ControlledSelectField name="state" options={toOptions(SUPPLIER_STATES)} className="bg-light" />
            </div>
            <div className="sm:col-span-2">
              <Field label="Address" name="address" />
            </div>
            <Field label="Country of Origin" name="country" />
            <Field label="Port of Origin" name="portOfOrigin" />
            <Field label="Product / Material" name="typeOfProduct" placeholder="e.g. Fabric, Garment" />
            <Field label="Commission %" name="commission" type="number" />
            <Field label="Min Order Quantity" name="minOrderQuantity" type="number" />
            <Field label="Min Order Surcharge" name="minOrderSurcharge" type="number" />
            <div>
              <InputLabel label="Payment Term" className={L} />
              <ControlledSelectField name="paymentTerms" options={toOptions(PAYMENT_TERMS)} placeholder="Select" className="bg-light" />
            </div>
            <Field label="Volume Capacity" name="volumeCapacity" type="number" />
            <Field label="Lead Time" name="leadTime" placeholder="e.g. 60 days" />
            <Field label="Initial MOQ" name="initialMoq" type="number" />
            <Field label="Re-Order MOQ" name="reorderMoq" type="number" />
            <div className="flex items-end pb-2">
              <ControlledCheckField name="compliant" label="Compliant" />
            </div>
          </>
        )}
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
