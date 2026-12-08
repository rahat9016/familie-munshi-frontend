"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSearchableSelectField from "@/src/components/shared/FromController/ControlledSearchableSelectField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { FIT_OPTIONS } from "../../data/mockSizeChartData";
import ImageDropField from "../../shared/ImageDropField";
import { TemplateFormType } from "../Schema";
import { TemplateFormProps } from "../types";
import {
  DIVISION_OPTIONS,
  STATUS_OPTIONS,
  UNIT_OPTIONS,
} from "../utils/templateFormData";

export default function TemplateForm({
  onSubmit,
  onCancel,
  rangeOptions,
  categoryOptions,
  isPending = false,
}: TemplateFormProps) {
  const methods = useFormContext<TemplateFormType>();

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-4">
        <div>
          <InputLabel label="Size Chart Template" required />
          <ControlledInputField
            name="name"
            className="bg-light"
            placeholder="e.g. 130-GP-000-12-130-GTR-138"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <InputLabel label="Category" required />
            <ControlledSearchableSelectField
              name="category"
              options={categoryOptions}
              placeholder="Select category"
              emptyMessage="No category found."
            />
          </div>
          <div>
            <InputLabel label="Fit" required />
            <ControlledSearchableSelectField
              name="fit"
              options={FIT_OPTIONS}
              placeholder="Select fit"
            />
          </div>
          <div>
            <InputLabel label="Division" required />
            <ControlledSelectField
              name="division"
              options={DIVISION_OPTIONS}
              className="bg-light"
            />
          </div>
          <div>
            <InputLabel label="Size Range" required />
            <ControlledSearchableSelectField
              name="sizeRangeId"
              options={rangeOptions}
              placeholder="Select size range"
              emptyMessage="No size ranges — create one in Size Range."
            />
          </div>
          <div>
            <InputLabel label="Status" />
            <ControlledSelectField
              name="status"
              options={STATUS_OPTIONS}
              className="bg-light"
            />
          </div>
          <div>
            <InputLabel label="Unit" />
            <ControlledSelectField
              name="unit"
              options={UNIT_OPTIONS}
              className="bg-light"
            />
          </div>
        </div>

        <div>
          <InputLabel label="GPR Description" />
          <ControlledTextareaField
            name="gprDescription"
            placeholder={"chest: 57,5 cm\nwaist: 56 cm"}
          />
        </div>

        <div>
          <InputLabel label="GPR History" />
          <ControlledInputField
            name="gprHistory"
            className="bg-light"
            placeholder="e.g. based on: 130-GP-000-12-130-GTX-132"
          />
        </div>

        <div>
          <InputLabel label="Image" />
          <ImageDropField name="image" />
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
