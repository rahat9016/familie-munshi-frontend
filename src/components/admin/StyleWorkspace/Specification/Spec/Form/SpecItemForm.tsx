"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import InputLabel from "@/src/components/shared/InputLabel";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { useFormContext } from "react-hook-form";
import { SpecItemFormType } from "../Schema";
import { SpecItemFormProps } from "../types";

/** "New Special" — a custom spec item for one section. */
export default function SpecItemForm({ specType, onSubmit, onCancel }: SpecItemFormProps) {
  const methods = useFormContext<SpecItemFormType>();
  const submit = (andNew: boolean) => methods.handleSubmit((d) => onSubmit(d, andNew));
  return (
    <form onSubmit={submit(false)} className="space-y-4">
      <div>
        <InputLabel label="Spec Type" required className="text-sm" />
        <Input value={specType} disabled className="h-11 bg-light" />
      </div>
      <div>
        <InputLabel label="Spec Item" required className="text-sm" />
        <ControlledInputField name="specItem" className="bg-light" placeholder="e.g. neckline front" />
      </div>
      <div>
        <InputLabel label="Code" className="text-sm" />
        <ControlledInputField name="code" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Description" className="text-sm" />
        <ControlledInputField name="description" className="bg-light" />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={submit(true)}>Save &amp; New</Button>
        <Button type="submit" className="bg-primary text-white hover:bg-primary/90">Save</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
