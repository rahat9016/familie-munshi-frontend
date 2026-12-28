"use client";

import { useIsClient } from "@/src/hooks/useIsClient";
import { ITeamwearOrder } from "@/src/types/teamwearOrder";
import { Users } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { cancelTeamwearOrder, isOrderLocked, useStylesInProduction, useTeamwearOrders } from "./hooks/useTeamwearOrders";
import OrderDelivery from "./OrderDelivery";

const day = (iso: string) => (iso ? new Date(iso).toLocaleDateString() : "—");

function OrderCard({ order }: { order: ITeamwearOrder }) {
  const [confirming, setConfirming] = useState(false);
  const cancelled = order.status === "CANCELLED";
  // A style "Free For Production": no cancelling or reducing any more (review 27.12.2026).
  const locked = isOrderLocked(order, useStylesInProduction());
  const pieces = order.lines.reduce((s, l) => s + l.qty, 0);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 bg-gray-50/60 px-4 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-gray-900">{order.number}</span>
          <span className="text-gray-500">Ordered {day(order.createdAt)}</span>
          <span className="text-gray-500">Target date {day(order.targetDate)}</span>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            cancelled
              ? "border-red-200 bg-red-50 text-red-700"
              : locked
                ? "border-amber-200 bg-amber-50 text-amber-700"
                : "border-blue-200 bg-blue-50 text-blue-700"
          }`}
        >
          {cancelled ? "Cancelled" : locked ? "In production" : "Placed"}
        </span>
      </div>
      <div className="overflow-x-auto px-4 py-3">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500">
              <th className="py-1 pr-3 font-medium">Product</th>
              <th className="py-1 pr-3 font-medium">Colour</th>
              <th className="py-1 pr-3 font-medium">Size</th>
              <th className="py-1 font-medium">Pieces</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((l, i) => (
              <tr key={`${l.articleId}-${l.colorway}-${l.size}-${i}`} className="border-t border-gray-100">
                <td className="py-1.5 pr-3 text-gray-900">{l.title}</td>
                <td className="py-1.5 pr-3 text-gray-700">{l.marketingName}</td>
                <td className="py-1.5 pr-3 text-gray-700">{l.size}</td>
                <td className="py-1.5 font-semibold text-gray-900">{l.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <OrderDelivery order={order} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-4 py-3 text-sm">
        <span className="text-gray-600">{pieces} pieces</span>
        {!cancelled && locked && (
          <span className="text-xs text-gray-500">In production — the order can no longer be cancelled or reduced.</span>
        )}
        {!cancelled &&
          !locked &&
          (confirming ? (
            <span className="flex items-center gap-2">
              <span className="text-gray-700">Cancel this team order?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirming(false);
                  cancelTeamwearOrder(order.number).then(
                    () => toast.info(`Order ${order.number} cancelled`),
                    () => toast.error("Couldn't cancel the order")
                  );
                }}
                className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Yes, cancel
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Keep
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              Cancel order
            </button>
          ))}
      </div>
    </div>
  );
}

/**
 * My Orders → Custom-Teamwear bulk orders: what was ordered and where it goes.
 * The customer can cancel until a style is in production, never change quantities.
 */
export default function TeamwearOrders() {
  const orders = useTeamwearOrders();
  const isClient = useIsClient();
  if (!isClient || !orders.length) return null;
  return (
    <section className="space-y-3" aria-label="Team orders">
      <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
        <Users size={18} /> Team orders
      </h2>
      {orders.map((o) => (
        <OrderCard key={o.number} order={o} />
      ))}
    </section>
  );
}
