"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import StockMoveForm from "./Form/StockMoveForm";
import { StockMoveFormModalProps } from "./types";

/** Pieces in / out of one Box. Must render inside the container's FormProvider. */
export default function StockMoveFormModal({ box, onCancel, ...formProps }: StockMoveFormModalProps) {
  return (
    <Dialog open={!!box} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">Stock · {box?.code}</DialogTitle>
          <DialogDescription className="text-sm text-secondary-gary">
            The style&apos;s SKUs show the new &quot;Total Store Qty&quot; right away.
          </DialogDescription>
        </DialogHeader>
        {box && <StockMoveForm box={box} {...formProps} onCancel={onCancel} />}
      </DialogContent>
    </Dialog>
  );
}
