"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import ReceivedPoForm from "./Form/ReceivedPoForm";
import { ReceivedPoFormModalProps } from "./types";

/** Actual TA → + ADD PO. Must render inside the container's FormProvider. */
export default function ReceivedPoFormModal({ isOpen, onCancel, ...formProps }: ReceivedPoFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">Received PO</DialogTitle>
        </DialogHeader>
        <ReceivedPoForm {...formProps} onCancel={onCancel} />
      </DialogContent>
    </Dialog>
  );
}
