import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledToggleField from "@/src/components/shared/FromController/ControlledToggleField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { DepartmentFormType } from "../Schema";
import { DepartmentFormProps } from "../types";

export default function DepartmentForm({
  onSubmit,
  onCancel,
  isEditMode = false,
  error,
  isPending = false,
}: DepartmentFormProps) {
  const methods = useFormContext<DepartmentFormType>();

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="w-full space-y-5 mt-2"
    >
      <div>
        <InputLabel label="Department Name" required />
        <ControlledInputField
          className="bg-light"
          name="name"
          placeholder="e.g. Menswear"
        />
      </div>

      <div>
        <InputLabel label="Status" />
        <div className="flex items-center gap-3">
          <ControlledToggleField name="isActive" defaultChecked />
          <span className="text-sm text-secondary-gary">Active / Inactive</span>
        </div>
      </div>

      <ErrorMessage error={error} />

      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="text-secondary-foreground bg-transparent hover:bg-transparent border shadow-none cursor-pointer"
        >
          Cancel
        </Button>
        <SubmitButton
          label={isEditMode ? "Update" : "Create"}
          isLoading={isPending}
        />
      </div>
    </form>
  );
}
