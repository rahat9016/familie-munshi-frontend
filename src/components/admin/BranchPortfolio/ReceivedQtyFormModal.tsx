"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import ReceivedQtyForm from "./Form/ReceivedQtyForm";
import { poLabel } from "./hooks/usePortfolioStore";
import { ReceivedQtyFormModalProps } from "./types";

/** Actual TA → ⋮ Edit: the received quantity. Must render inside the container's FormProvider. */
export default function ReceivedQtyFormModal({ item, onCancel, ...formProps }: ReceivedQtyFormModalProps) {
  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="bg-white sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">Edit {item && poLabel(item)}</DialogTitle>
        </DialogHeader>
        <ReceivedQtyForm {...formProps} onCancel={onCancel} />
      </DialogContent>
    </Dialog>
  );
}
