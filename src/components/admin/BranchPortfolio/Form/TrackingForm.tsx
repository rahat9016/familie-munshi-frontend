import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { TrackingFormType } from "../Schema";
import { TrackingFormProps } from "../types";

export default function TrackingForm({ onSubmit, onCancel }: TrackingFormProps) {
  const methods = useFormContext<TrackingFormType>();
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="mt-2 w-full space-y-4">
      <div>
        <InputLabel label="Tracking Number" required />
        <ControlledInputField name="trackingNumber" placeholder="e.g. DHL 00340434161234567890" className="bg-light" />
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
