import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { ReceivedQtyFormType } from "../Schema";
import { ReceivedQtyFormProps } from "../types";

export default function ReceivedQtyForm({ onSubmit, onCancel }: ReceivedQtyFormProps) {
  const methods = useFormContext<ReceivedQtyFormType>();
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="mt-2 w-full space-y-4">
      <div>
        <InputLabel label="Received Quantity" required />
        <ControlledInputField name="qty" type="number" className="bg-light" />
      </div>
      <div className="flex items-center justify-end gap-4">
        <Button type="button" onClick={onCancel} className="cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent">
          Cancel
        </Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
