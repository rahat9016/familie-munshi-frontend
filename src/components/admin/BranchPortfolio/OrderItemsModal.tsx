"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { ArrowLeft } from "lucide-react";
import OrderItemCard from "./OrderItemCard";
import { OrderItemsModalProps } from "./types";
import { orderPicks } from "./utils/portfolioData";

/** PACKAGE … MONEY → an order number: Location & Product details (which Box each item came out of). */
export default function OrderItemsModal({ order, onClose }: OrderItemsModalProps) {
  return (
    <Dialog open={!!order} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-2 border-amber-400 bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">
            <button type="button" onClick={onClose} className="inline-flex cursor-pointer items-center gap-2 hover:underline">
              <ArrowLeft className="size-4" /> {order?.orderNumber}
            </button>
          </DialogTitle>
        </DialogHeader>
        {order && (
          <div data-testid="order-items" className="space-y-3">
            {orderPicks(order).map((p) => (
              <OrderItemCard key={p.key} orderNumber={order.orderNumber} box={p.box} line={p.line} pieces={p.qty} />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
