import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { BoxFormType } from "../Schema";
import { BoxFormProps } from "../types";

export default function BoxForm({ onSubmit, onCancel, isEditMode = false, error, isPending = false }: BoxFormProps) {
  const methods = useFormContext<BoxFormType>();

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="mt-2 w-full space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <InputLabel label="Box Code" required />
          <ControlledInputField className="bg-light" name="code" placeholder="BOX-001" />
        </div>
        <div>
          <InputLabel label="Name" />
          <ControlledInputField className="bg-light" name="name" placeholder="Shelf A · top" />
        </div>
      </div>
      <div>
        <InputLabel label="Note" />
        <ControlledInputField className="bg-light" name="note" placeholder="Where it stands, what goes in it…" />
      </div>

      <ErrorMessage error={error} />

      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
        >
          Cancel
        </Button>
        <SubmitButton isLoading={isPending} label={isEditMode ? "Update" : "Create"} />
      </div>
    </form>
  );
}
