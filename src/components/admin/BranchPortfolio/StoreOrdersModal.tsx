"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import OrderItemCard from "./OrderItemCard";
import { StoreOrdersModalProps } from "./types";

/**
 * STORE → a line's number: its orders (first come first). Click one to see
 * which Box holds each item; Done collects it and the order goes to PACKAGE.
 */
export default function StoreOrdersModal({ line, orders, onCollect, onClose }: StoreOrdersModalProps) {
  const [openId, setOpenId] = useState<string>();
  const open = orders.find((o) => o.order.id === openId);

  const close = () => {
    setOpenId(undefined);
    onClose();
  };

  return (
    <Dialog open={!!line} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-2 border-amber-400 bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">
            {open ? (
              <button type="button" onClick={() => setOpenId(undefined)} className="inline-flex cursor-pointer items-center gap-2 hover:underline">
                <ArrowLeft className="size-4" /> {open.order.orderNumber}
              </button>
            ) : (
              <>Order Items · Line {line?.name}</>
            )}
          </DialogTitle>
        </DialogHeader>

        {!open ? (
          <ol data-testid="store-orders" className="divide-y divide-light-dark rounded-md border border-amber-400">
            {orders.length === 0 && <li className="p-3 text-center text-xs text-secondary-gary">No order waits in this line.</li>}
            {orders.map(({ order }, i) => (
              <li key={order.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(order.id)}
                  className="w-full cursor-pointer px-3 py-2 text-left text-sm font-semibold text-secondary-dark hover:bg-amber-50"
                >
                  {i + 1}. {order.orderNumber}
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <div className="space-y-3">
            {open.items.map(({ index, box }) => {
              const item = open.order.lines[index];
              return (
                <OrderItemCard
                  key={index}
                  orderNumber={open.order.orderNumber}
                  box={box.code}
                  line={item}
                  pieces={item.qty - item.picked}
                  action={
                    <button
                      type="button"
                      onClick={() => {
                        // The chart shows again once the last card is collected.
                        if (onCollect(open.order.id, index, box) && open.items.length === 1) close();
                      }}
                      className="cursor-pointer rounded-lg border-2 border-amber-400 bg-[#FBE3D6] px-5 py-2 font-bold hover:bg-amber-200"
                    >
                      Done
                    </button>
                  }
                />
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
