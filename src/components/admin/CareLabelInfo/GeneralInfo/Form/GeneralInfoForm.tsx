"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { CARE_PURPOSES } from "@/src/types/careLabel";
import { Controller, useFormContext } from "react-hook-form";
import { toOptions } from "../../../StyleWorkspace/utils/workspaceUtils";
import { GeneralInfoFormType } from "../Schema";
import { GeneralInfoFormProps } from "../types";

export default function GeneralInfoForm({ typeSuggestions, onSubmit, onCancel }: GeneralInfoFormProps) {
  const methods = useFormContext<GeneralInfoFormType>();
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <InputLabel label="Info" required className="text-sm" />
        <ControlledInputField name="name" className="bg-light" placeholder="e.g. Designed in Germany" />
      </div>
      <div>
        <InputLabel label="Purpose" required className="text-sm" />
        <ControlledSelectField name="purpose" options={toOptions(CARE_PURPOSES)} className="bg-light" />
      </div>
      <div>
        <InputLabel label="Type" required className="text-sm" />
        <Controller
          name="infoType"
          control={methods.control}
          render={({ field, fieldState: { error } }) => (
            <div>
              <Input {...field} list="general-info-types" autoComplete="off" placeholder="e.g. Origin" className="h-11 bg-light" />
              <datalist id="general-info-types">{typeSuggestions.map((t) => <option key={t} value={t} />)}</datalist>
              {error && <p className="mt-1 pl-2 text-xs text-rose-500">{error.message}</p>}
            </div>
          )}
        />
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
