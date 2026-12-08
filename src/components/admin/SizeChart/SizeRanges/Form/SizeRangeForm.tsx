"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSearchableSelectField from "@/src/components/shared/FromController/ControlledSearchableSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import ImageDropField from "../../shared/ImageDropField";
import { SizeRangeFormType } from "../Schema";
import { SizeRangeFormProps } from "../types";

export default function SizeRangeForm({
  onSubmit,
  onCancel,
  sizeOptions,
  isPending = false,
}: SizeRangeFormProps) {
  const methods = useFormContext<SizeRangeFormType>();

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="mt-2 w-full space-y-4"
    >
      <div>
        <InputLabel label="Size Range" required />
        <ControlledInputField
          name="name"
          className="bg-light"
          placeholder="e.g. Letter Size, Inch-2Dim-33_34"
        />
      </div>

      <div>
        <InputLabel label="Default Size" required />
        <ControlledSearchableSelectField
          name="defaultSize"
          options={sizeOptions}
          placeholder="Select default size"
          searchPlaceholder="Search sizes..."
          emptyMessage="No sizes — add them in the Sizes tab first."
        />
        <p className="mt-1 text-xs text-secondary-gary">
          Other sizes are graded automatically from this size.
        </p>
      </div>

      <div>
        <InputLabel label="Image" />
        <ImageDropField name="image" className="h-28" maxSide={1200} />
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
