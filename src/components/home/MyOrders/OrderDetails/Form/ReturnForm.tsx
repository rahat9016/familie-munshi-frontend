import { ControlledCheckField } from "@/src/components/shared/FromController/ControlledCheckField";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { ReturnFormType } from "../Schema";
import { ReturnFormProps } from "../types";

export default function ReturnForm({ maxQty, onSubmit, onCancel }: ReturnFormProps) {
  const methods = useFormContext<ReturnFormType>();
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
      <div className="rounded-md border-2 border-amber-400">
        <div className="border-b border-amber-300 px-3 py-2">
          <ControlledCheckField name="rentADressBack" label="Rent-a-Dress Back" />
        </div>
        <ControlledTextareaField name="reasons" placeholder="e.g. Fitting" className="min-h-40 rounded-none border-0 shadow-none focus-visible:ring-0" />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <label className="flex items-center gap-3 text-lg font-bold text-foreground">
          Quantity
          <span className="w-24">
            <ControlledInputField name="qty" type="number" className="bg-[#FBE3D6]" />
          </span>
          <span className="text-xs font-normal text-muted-foreground">of {maxQty}</span>
        </label>
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" onClick={onCancel} className="cursor-pointer text-base font-bold">
            Cancel
          </Button>
          <Button type="submit" className="cursor-pointer border-2 border-amber-400 bg-[#F8CBAD] px-6 text-base font-bold text-foreground hover:bg-amber-300">
            SAVE
          </Button>
        </div>
      </div>
    </form>
  );
}
