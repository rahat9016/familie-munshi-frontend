"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { DATA_PACKAGE_TEMPLATES, SR_TEMPLATES, SR_TYPES, SrType } from "@/src/types/styleWorkspace";
import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { EMPLOYEES } from "../../../data/mockWorkspaceData";
import { SUPPLIER_OPTIONS } from "../../../Samples/utils/sampleFormData";
import { toOptions } from "../../../utils/workspaceUtils";
import { SupplierRequestFormType } from "../Schema";
import { SupplierRequestFormProps } from "../types";
import { DEFAULT_TEMPLATE } from "../utils/supplierRequestFormData";

const L = "text-sm";

export default function SupplierRequestForm({ articleId, onSubmit, onCancel }: SupplierRequestFormProps) {
  const methods = useFormContext<SupplierRequestFormType>();
  const srType = useWatch({ control: methods.control, name: "srType" }) as SrType;

  // Changing the SR type suggests its usual template.
  useEffect(() => {
    if (srType) methods.setValue("template", DEFAULT_TEMPLATE[srType] as SupplierRequestFormType["template"]);
  }, [srType, methods]);

  const submit = (mode: "save" | "new" | "go") => methods.handleSubmit((d) => onSubmit(d, mode));

  return (
    <form onSubmit={submit("save")} className="grid gap-5 md:grid-cols-[minmax(0,1fr)_15rem]">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <InputLabel label="Type" required className={L} />
          <Input value="Style" disabled className="h-11 bg-light" />
        </div>
        <div>
          <InputLabel label="SR Type" required className={L} />
          <ControlledSelectField name="srType" options={toOptions(SR_TYPES)} className="bg-light" />
        </div>
        <div className="sm:col-span-2">
          <InputLabel label="Supplier Request Template" required className={L} />
          <ControlledSelectField name="template" options={toOptions(SR_TEMPLATES)} className="bg-light" />
        </div>
        <div>
          <InputLabel label="Suppliers" required className={L} />
          <ControlledSelectField name="supplier" options={SUPPLIER_OPTIONS} className="bg-light" />
        </div>
        <div>
          <InputLabel label="Styles" className={L} />
          <Input value={articleId} disabled className="h-11 bg-light" />
        </div>
        <div className="sm:col-span-2">
          <InputLabel label="Supplier Request" required className={L} />
          <ControlledInputField name="name" className="bg-light" />
        </div>
        <div>
          <InputLabel label="Requester" className={L} />
          <ControlledSelectField name="requester" options={toOptions(EMPLOYEES)} placeholder="Select requester" className="bg-light" />
        </div>
        <div>
          <InputLabel label="SR Due Date" className={L} />
          <ControlledInputField name="dueDate" type="date" className="bg-light" />
        </div>
        <div>
          <InputLabel label="SR Recipient" className={L} />
          <ControlledInputField name="recipient" className="bg-light" placeholder="Supplier contact" />
        </div>
        <div>
          <InputLabel label="Data Package Template" required className={L} />
          <ControlledSelectField name="dataPackageTemplate" options={toOptions(DATA_PACKAGE_TEMPLATES)} className="bg-light" />
        </div>
      </div>
      <aside className="h-fit rounded-lg bg-light p-4 text-sm">
        <h3 className="mb-3 font-semibold text-secondary">Supplier Request Overview</h3>
        {[
          ["Suppliers Selected", 1],
          ["Products Selected", 1],
          ["Supplier Quotes to be Generated", 1],
          ["Samples to be Generated", 0],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between py-1 text-secondary-gary">
            <span>{k}:</span>
            <b className="text-secondary">{v}</b>
          </div>
        ))}
      </aside>
      <div className="flex flex-wrap justify-end gap-2 md:col-span-2">
        <Button type="button" variant="outline" onClick={submit("go")}>Save &amp; Go</Button>
        <Button type="button" variant="outline" onClick={submit("new")}>Save &amp; New</Button>
        <Button type="submit" className="bg-primary text-white hover:bg-primary/90">Save</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
