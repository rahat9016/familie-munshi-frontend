"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import ReturnForm from "./Form/ReturnForm";
import { ReturnFormModalProps } from "./types";

/** REASONS*: Rent-a-Dress Back, free text and the quantity. Must render inside the page's FormProvider. */
export default function ReturnFormModal({ isOpen, onCancel, ...formProps }: ReturnFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="border-2 border-amber-400 bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">REASONS *</DialogTitle>
        </DialogHeader>
        <ReturnForm {...formProps} onCancel={onCancel} />
      </DialogContent>
    </Dialog>
  );
}
