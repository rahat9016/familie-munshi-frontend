"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import ControlledToggleField from "@/src/components/shared/FromController/ControlledToggleField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import ImageDropField from "../../../SizeChart/shared/ImageDropField";
import { ColoredMaterialFormType } from "../Schema";
import { ColoredMaterialFormProps } from "../types";
import {
  COLOR_STANDARD_OPTIONS,
  STATUS_OPTIONS,
} from "../utils/coloredMaterialFormData";

export default function ColoredMaterialForm({
  onSubmit,
  onCancel,
  isPending = false,
}: ColoredMaterialFormProps) {
  const methods = useFormContext<ColoredMaterialFormType>();

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-4">
        <div>
          <InputLabel label="Colored Material" required />
          <ControlledInputField
            name="name"
            className="bg-light"
            placeholder="e.g. cw1: Dark silver"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <InputLabel label="Print Design" />
            <ControlledInputField name="printDesign" className="bg-light" />
          </div>
          <div>
            <InputLabel label="Color Specification" />
            <ControlledInputField name="colorSpecification" className="bg-light" />
          </div>
          <div>
            <InputLabel label="Pantone" />
            <ControlledInputField
              name="pantone"
              className="bg-light"
              placeholder="e.g. 19-4052 TCX"
            />
          </div>
          <div>
            <InputLabel label="Color Standard" />
            <ControlledSelectField
              name="colorStandard"
              options={COLOR_STANDARD_OPTIONS}
              placeholder="Select standard"
              className="bg-light"
            />
          </div>
          <div>
            <InputLabel label="Status" required />
            <ControlledSelectField
              name="status"
              options={STATUS_OPTIONS}
              className="bg-light"
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-light-dark px-3">
            <span className="text-sm font-semibold text-secondary">Active</span>
            <ControlledToggleField name="active" />
          </div>
        </div>

        <div>
          <InputLabel label="Description" />
          <ControlledTextareaField name="description" placeholder="Optional" />
        </div>

        <div>
          <InputLabel label="Image" />
          <ImageDropField name="image" className="h-28" maxSide={800} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-4 border-t border-light-dark px-6 py-4">
        <Button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="h-11 cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
        >
          Cancel
        </Button>
        <SubmitButton label="Save" isLoading={isPending} />
      </div>
    </form>
  );
}
