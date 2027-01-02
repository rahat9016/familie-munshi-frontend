"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { ReturnReasonModalProps } from "./types";

/** RETURN / PAY BACK → an order: the reasons the customer wrote. */
export default function ReturnReasonModal({ order, onClose }: ReturnReasonModalProps) {
  const ret = order?.ret;
  return (
    <Dialog open={!!ret} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-2 border-amber-400 bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">Reasons · {order?.orderNumber}</DialogTitle>
        </DialogHeader>
        {ret && (
          <div data-testid="return-reasons" className="space-y-3 text-sm">
            {ret.rentADressBack && <p className="inline-block rounded bg-cyan-100 px-2 py-1 font-medium text-cyan-800">Rent-a-Dress Back</p>}
            <p className="whitespace-pre-wrap rounded-md border border-amber-300 p-3 text-secondary-dark">{ret.reasons}</p>
            <p className="font-semibold">Quantity {String(ret.qty).padStart(2, "0")}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
