import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledToggleField from "@/src/components/shared/FromController/ControlledToggleField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { useFormContext } from "react-hook-form";
import { StyleCategoryFormType } from "../Schema";
import { StyleCategoryFormProps } from "../types";

export default function StyleCategoryForm({
  onSubmit,
  onCancel,
  isEditMode = false,
  error,
  isPending = false,
  departmentName,
}: StyleCategoryFormProps) {
  const methods = useFormContext<StyleCategoryFormType>();

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="w-full space-y-5 mt-2"
    >
      <div>
        <InputLabel label="Department" />
        {/* Fixed by the route — categories are created under this department. */}
        <Input
          className="bg-light"
          value={departmentName ?? ""}
          placeholder="Loading department..."
          disabled
          readOnly
        />
      </div>

      <div>
        <InputLabel label="Category Name" required />
        <ControlledInputField
          className="bg-light"
          name="name"
          placeholder="e.g. Shirts"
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
