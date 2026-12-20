import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { STOCK_MOVE_LABEL, STOCK_MOVE_REASONS } from "@/src/types/branchBox";
import { useFormContext } from "react-hook-form";
import { StockMoveFormType } from "../Schema";
import { StockMoveFormProps } from "../types";
import StockMoveSkuField from "./StockMoveSkuField";

export default function StockMoveForm({ box, onSubmit, onCancel, error }: StockMoveFormProps) {
  const methods = useFormContext<StockMoveFormType>();

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="mt-2 w-full space-y-5">
      <div>
        <InputLabel label="Movement" required />
        <ControlledSelectField
          name="reason"
          options={STOCK_MOVE_REASONS.map((r) => ({ label: STOCK_MOVE_LABEL[r], value: r }))}
          className="bg-light"
        />
      </div>

      <StockMoveSkuField box={box} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <InputLabel label="Pieces" required />
          <ControlledInputField className="bg-light" name="qty" type="number" placeholder="1" />
        </div>
        <div>
          <InputLabel label="Reference" />
          <ControlledInputField className="bg-light" name="reference" placeholder="Order no., delivery note…" />
        </div>
      </div>

      <ErrorMessage error={error} />

      <div className="flex items-center justify-end gap-4">
        <Button type="button" onClick={onCancel} className="cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent">
          Cancel
        </Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
