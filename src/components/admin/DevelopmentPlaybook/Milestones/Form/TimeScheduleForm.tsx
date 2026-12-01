"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { TimeScheduleFormType } from "../Schema";
import { TimeScheduleFormProps } from "../types";
import { COLLECTION_TYPE_OPTIONS } from "../utils/timeScheduleFormData";

export default function TimeScheduleForm({
  onSubmit,
  onCancel,
  isPending = false,
}: TimeScheduleFormProps) {
  const methods = useFormContext<TimeScheduleFormType>();

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="mt-2 w-full space-y-4">
      <div>
        <InputLabel label="Time Schedule" required />
        <ControlledInputField
          name="name"
          className="bg-light"
          placeholder="e.g. January 2027 (701)"
        />
      </div>

      <div>
        <InputLabel label="Collection Type" required />
        <ControlledSelectField
          name="collectionType"
          options={COLLECTION_TYPE_OPTIONS}
          placeholder="Select collection type"
          className="bg-light"
        />
      </div>

      <p className="text-xs text-secondary-gary">
        Milestone dates are fixed on the schedule page; the total duration is
        calculated from them.
      </p>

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
