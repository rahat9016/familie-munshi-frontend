import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { ReceivedPoFormType } from "../Schema";
import { ReceivedPoFormProps } from "../types";
import ReceivedPoSupplierField from "./ReceivedPoSupplierField";

export default function ReceivedPoForm({ onSubmit, onCancel }: ReceivedPoFormProps) {
  const methods = useFormContext<ReceivedPoFormType>();

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="mt-2 w-full space-y-4">
      <ReceivedPoSupplierField />
      <div className="grid grid-cols-[10rem_1fr] items-center gap-3">
        <InputLabel label="Received Quantity" required />
        <ControlledInputField name="qty" type="number" placeholder="0" className="bg-light" />
      </div>
      <div className="flex items-center justify-end gap-4 pt-2">
        <Button type="button" onClick={onCancel} className="cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent">
          Cancel
        </Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
