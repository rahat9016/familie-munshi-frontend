"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import ControlledToggleField from "@/src/components/shared/FromController/ControlledToggleField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import ImageDropField from "../../shared/ImageDropField";
import { PomFormType } from "../Schema";
import { PomFormProps } from "../types";

export default function PomForm({
  onSubmit,
  onCancel,
  isPending = false,
}: PomFormProps) {
  const methods = useFormContext<PomFormType>();

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="mt-2 w-full space-y-4"
    >
      <div>
        <InputLabel label="POM Number" required />
        <ControlledInputField
          name="code"
          className="bg-light"
          placeholder="e.g. 0037"
        />
      </div>

      <div>
        <InputLabel label="Image" />
        <ImageDropField name="image" />
      </div>

      <div>
        <InputLabel label="Description" required />
        <ControlledTextareaField
          name="description"
          placeholder="e.g. chest back, 2 cm under armhole"
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-light-dark p-3">
        <div>
          <p className="text-sm font-semibold text-secondary">Active</p>
          <p className="text-xs text-secondary-gary">
            Only active POMs can be added to size chart templates.
          </p>
        </div>
        <ControlledToggleField name="active" />
      </div>

      <div className="flex items-center justify-end gap-4 pt-2">
        <Button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
        >
          Cancel
        </Button>
        <SubmitButton label="Save" isLoading={isPending} />
      </div>
    </form>
  );
}
