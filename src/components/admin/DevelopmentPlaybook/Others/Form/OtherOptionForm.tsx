"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { OtherOptionFormType } from "../Schema";
import { OtherOptionFormProps } from "../types";
import { APPLICATION_AREA_OPTIONS } from "../utils/otherOptionFormData";
import OtherOptionImagesField from "./OtherOptionImagesField";
import OtherOptionTypeField from "./OtherOptionTypeField";

export default function OtherOptionForm({
  onSubmit,
  onCancel,
  isPending = false,
  typeSuggestions,
}: OtherOptionFormProps) {
  const methods = useFormContext<OtherOptionFormType>();

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="mt-2 w-full space-y-4">
      <div>
        <InputLabel label="Others Type" required />
        <OtherOptionTypeField suggestions={typeSuggestions} />
        <p className="mt-1 text-xs text-secondary-gary">
          The list this value belongs to, e.g. Fit.
        </p>
      </div>

      <div>
        <InputLabel label="Others" required />
        <ControlledInputField
          name="name"
          className="bg-light"
          placeholder="e.g. Slim, Regular, Relax"
        />
      </div>

      <div>
        <InputLabel label="Application Area" required />
        <ControlledSelectField
          name="applicationArea"
          options={APPLICATION_AREA_OPTIONS}
          placeholder="Where this option is used"
          className="bg-light"
        />
      </div>

      <div>
        <InputLabel label="Description" />
        <ControlledTextareaField
          name="description"
          placeholder="Optional note"
          className="h-20"
        />
      </div>

      <div>
        <InputLabel label="Pictures" />
        <OtherOptionImagesField />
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
