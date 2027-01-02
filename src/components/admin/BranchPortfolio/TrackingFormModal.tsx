"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import TrackingForm from "./Form/TrackingForm";
import { TrackingFormModalProps } from "./types";

/** AWB → ⋮ Tracking Number: saved to the customer's order (Payment & Delivery). */
export default function TrackingFormModal({ order, onCancel, ...formProps }: TrackingFormModalProps) {
  return (
    <Dialog open={!!order} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">Tracking Number · {order?.orderNumber}</DialogTitle>
          <DialogDescription className="text-sm text-secondary-gary">The customer sees it in My Orders → Payment &amp; Delivery.</DialogDescription>
        </DialogHeader>
        <TrackingForm {...formProps} onCancel={onCancel} />
      </DialogContent>
    </Dialog>
  );
}
