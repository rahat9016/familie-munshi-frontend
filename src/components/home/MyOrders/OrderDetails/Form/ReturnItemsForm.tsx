import { Button } from "@/src/components/ui/button";
import { ReturnItemsFormProps } from "../types";
import ReturnItemsField from "./ReturnItemsField";

/** RETURN step 1: pick the items, SAVE goes on to the reasons. */
export default function ReturnItemsForm({ choices, onNext, onCancel }: ReturnItemsFormProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Which items do you send back?</p>
      <ReturnItemsField choices={choices} />
      <div className="flex items-center justify-end gap-4">
        <Button type="button" variant="ghost" onClick={onCancel} className="cursor-pointer text-base font-bold">
          Cancel
        </Button>
        <Button
          type="button"
          onClick={onNext}
          className="cursor-pointer border-2 border-amber-400 bg-[#F8CBAD] px-6 text-base font-bold text-foreground hover:bg-amber-300"
        >
          SAVE
        </Button>
      </div>
    </div>
  );
}
