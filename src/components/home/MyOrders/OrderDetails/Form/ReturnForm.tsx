import { ControlledCheckField } from "@/src/components/shared/FromController/ControlledCheckField";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import { Button } from "@/src/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { ReturnFormType } from "../Schema";
import { ReturnFormProps } from "../types";
import ReturnItemQtyField from "./ReturnItemQtyField";

/** RETURN step 2 (REASONS*): the picked items with an optional Qty each, the reasons and the total Quantity. */
export default function ReturnForm({ choices, onSubmit, onBack, onCancel }: ReturnFormProps) {
  const methods = useFormContext<ReturnFormType>();
  const items = useWatch({ control: methods.control, name: "items" }) ?? [];
  const most = items.reduce((s, i) => s + (choices.find((c) => c.lineIndex === i.lineIndex)?.left ?? 0), 0);

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
      <ul data-testid="return-picked" className="divide-y divide-amber-200 rounded-md border border-amber-300">
        {items.map((item, index) => {
          const c = choices.find((x) => x.lineIndex === item.lineIndex);
          return (
            <li key={item.lineIndex} data-testid="return-picked-item" className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="min-w-0">
                <span className="line-clamp-1 text-sm font-semibold text-foreground">{c?.name}</span>
                {c?.sku && <span className="block text-xs text-muted-foreground">{c.sku}</span>}
              </span>
              <ReturnItemQtyField index={index} max={c?.left ?? 1} />
            </li>
          );
        })}
      </ul>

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
          <span className="text-xs font-normal text-muted-foreground">of {most}</span>
        </label>
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" onClick={onBack} className="cursor-pointer gap-1 text-base font-bold">
            <ArrowLeft className="size-4" /> Items
          </Button>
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
