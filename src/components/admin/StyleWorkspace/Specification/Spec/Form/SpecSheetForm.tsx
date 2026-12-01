"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import { Button } from "@/src/components/ui/button";
import { SPEC_TYPES } from "@/src/types/styleWorkspace";
import { useFormContext } from "react-hook-form";
import { toOptions } from "../../../utils/workspaceUtils";
import { SpecSheetFormType } from "../Schema";
import { SpecSheetFormProps } from "../types";

export default function SpecSheetForm({ onSubmit, onCancel }: SpecSheetFormProps) {
  const methods = useFormContext<SpecSheetFormType>();
  const submit = (mode: "save" | "new" | "go") => methods.handleSubmit((d) => onSubmit(d, mode));
  return (
    <form onSubmit={submit("save")} className="space-y-4">
      <div>
        <InputLabel label="Spec Type" required className="text-sm" />
        <ControlledSelectField name="specType" options={toOptions(SPEC_TYPES)} placeholder="Select spec type" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Spec Data Sheet" className="text-sm" />
        <ControlledInputField name="name" className="bg-light" placeholder="e.g. Stitching Chart" />
      </div>
      <div>
        <InputLabel label="Description" className="text-sm" />
        <ControlledInputField name="description" className="bg-light" />
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={submit("go")}>Save &amp; Go</Button>
        <Button type="button" variant="outline" onClick={submit("new")}>Save &amp; New</Button>
        <Button type="submit" className="bg-primary text-white hover:bg-primary/90">Save</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
