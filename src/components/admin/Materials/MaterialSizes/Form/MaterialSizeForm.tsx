"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { MaterialSizeFormType } from "../Schema";
import { MaterialSizeFormProps } from "../types";

export default function MaterialSizeForm({
  onSubmit,
  onCancel,
  isPending = false,
}: MaterialSizeFormProps) {
  const methods = useFormContext<MaterialSizeFormType>();

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="mt-2 w-full space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <InputLabel label="Size" required />
          <ControlledInputField name="size" className="bg-light" placeholder="e.g. #3" />
        </div>
        <div>
          <InputLabel label="Sort Order" required />
          <ControlledInputField name="sortOrder" type="number" className="bg-light" />
        </div>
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
