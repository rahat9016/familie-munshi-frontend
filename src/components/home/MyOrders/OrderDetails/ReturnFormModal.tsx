"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import ReturnForm from "./Form/ReturnForm";
import ReturnItemsForm from "./Form/ReturnItemsForm";
import { ReturnFormModalProps } from "./types";

/**
 * RETURN: first the order's items to pick, then REASONS* for the picked ones.
 * Must render inside the page's FormProvider.
 */
export default function ReturnFormModal({ step, onNext, onCancel, onBack, ...rest }: ReturnFormModalProps) {
  return (
    <Dialog open={!!step} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-2 border-amber-400 bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">{step === "items" ? "RETURN · Items" : "REASONS *"}</DialogTitle>
        </DialogHeader>
        {step === "items" ? (
          <ReturnItemsForm choices={rest.choices} onNext={onNext} onCancel={onCancel} />
        ) : (
          <ReturnForm {...rest} onBack={onBack} onCancel={onCancel} />
        )}
      </DialogContent>
    </Dialog>
  );
}
