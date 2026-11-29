"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { SIZE_TYPE_KEYS, SIZE_TYPE_LABELS } from "@/src/types/sizeChart";
import { useFormContext } from "react-hook-form";
import { SizeFormType } from "../Schema";
import { SizeFormProps } from "../types";
import { DIMENSION_TYPE_OPTIONS } from "../utils/sizeFormData";

export default function SizeForm({
  onSubmit,
  onCancel,
  isPending = false,
}: SizeFormProps) {
  const methods = useFormContext<SizeFormType>();

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="mt-2 w-full space-y-4"
    >
      <div>
        <InputLabel label="Size" required />
        <ControlledInputField
          name="name"
          className="bg-light"
          placeholder="e.g. XL, 32, 34"
        />
      </div>

      <div>
        <InputLabel label="Dimension Type" required />
        <ControlledSelectField
          name="dimensionType"
          options={DIMENSION_TYPE_OPTIONS}
          placeholder="Select dimension type"
          className="bg-light"
        />
        <p className="mt-1 text-xs text-secondary-gary">
          Size = main size header · Length / Depth / Angle = extra dimensions
          for 2D / 3D ranges.
        </p>
      </div>

      <div>
        <InputLabel label="Size Type" />
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {SIZE_TYPE_KEYS.map((k) => (
            <div key={k}>
              <span className="mb-1 block text-center text-xs font-medium text-secondary-gary">
                {SIZE_TYPE_LABELS[k]}
              </span>
              <ControlledInputField
                name={`sizeTypes.${k}`}
                className="bg-light text-center"
                placeholder="—"
              />
            </div>
          ))}
        </div>
        <p className="mt-1 text-xs text-secondary-gary">
          Regional equivalents shown on the website, e.g. M → D 48, US 38.
        </p>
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
