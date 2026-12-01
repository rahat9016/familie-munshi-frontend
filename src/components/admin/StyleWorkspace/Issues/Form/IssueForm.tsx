"use client";

import { ControlledCheckField } from "@/src/components/shared/FromController/ControlledCheckField";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import { Button } from "@/src/components/ui/button";
import { CLAIM_STATUSES, CLAIM_SUBTYPES } from "@/src/types/styleWorkspace";
import { useFormContext } from "react-hook-form";
import { ACTIVE_COLORWAYS, EMPLOYEES, SELECTED_SIZES } from "../../data/mockWorkspaceData";
import ChipMultiField from "../../shared/ChipMultiField";
import { toOptions } from "../../utils/workspaceUtils";
import { IssueFormType } from "../Schema";
import { IssueFormProps } from "../types";

const L = "text-sm";

export default function IssueForm({ onSubmit, onCancel, isEdit = false }: IssueFormProps) {
  const methods = useFormContext<IssueFormType>();
  const submit = (andNew: boolean) => methods.handleSubmit((d) => onSubmit(d, andNew));
  return (
    <form onSubmit={submit(false)} className="space-y-4">
      <div>
        <InputLabel label="Issue" required className={L} />
        <ControlledInputField name="issue" className="bg-light" placeholder="e.g. No rivet at coin pocket" />
      </div>
      <div>
        <InputLabel label="Owner" required className={L} />
        <ControlledSelectField name="owner" options={toOptions(EMPLOYEES)} placeholder="Select employee" className="bg-light" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <InputLabel label="Claim SubType" required className={L} />
          <ControlledSelectField name="claimSubType" options={toOptions(CLAIM_SUBTYPES)} className="bg-light" />
        </div>
        <div>
          <InputLabel label="Claim Status" className={L} />
          <ControlledSelectField name="claimStatus" options={toOptions(CLAIM_STATUSES)} placeholder="Select status" className="bg-light" />
        </div>
      </div>
      <div>
        <InputLabel label="Product Colors (active)" required className={L} />
        <ChipMultiField name="productColors" options={ACTIVE_COLORWAYS} />
      </div>
      <div>
        <InputLabel label="Sizes (active)" required className={L} />
        <ChipMultiField name="sizes" options={SELECTED_SIZES} />
      </div>
      {!isEdit && (
        <ControlledCheckField name="perCombination" label="Create Issues per each Product Color/Size combination" />
      )}
      <div className="flex justify-end gap-2">
        {!isEdit && <Button type="button" variant="outline" onClick={submit(true)}>Save &amp; New</Button>}
        <Button type="submit" className="bg-primary text-white hover:bg-primary/90">Save</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
