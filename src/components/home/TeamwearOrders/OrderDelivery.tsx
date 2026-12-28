"use client";

import { ITeamwearOrder } from "@/src/types/teamwearOrder";
import { useState } from "react";
import { toast } from "react-toastify";
import { updateTeamwearDelivery } from "./hooks/useTeamwearOrders";

const FIELDS = [
  ["recipientAddress", "Recipient address"],
  ["warehouseLocation", "Warehouse location"],
] as const;

/** Where the team order goes: the customer can change it, also once it is in production. */
export default function OrderDelivery({ order }: { order: ITeamwearOrder }) {
  const [draft, setDraft] = useState<{ recipientAddress: string; warehouseLocation: string } | null>(null);
  const cancelled = order.status === "CANCELLED";

  const save = () => {
    if (!draft) return;
    const next = { recipientAddress: draft.recipientAddress.trim(), warehouseLocation: draft.warehouseLocation.trim() };
    if (!next.recipientAddress) return void toast.error("Write the recipient address.");
    setDraft(null);
    updateTeamwearDelivery(order.number, next).then(
      () => toast.success("Delivery details saved"),
      () => toast.error("Couldn't save the delivery details")
    );
  };

  return (
    <div className="border-t border-gray-100 px-4 py-3 text-sm">
      {draft ? (
        <div className="space-y-2">
          {FIELDS.map(([key, label]) => (
            <label key={key} className="block">
              <span className="text-xs font-medium text-gray-500">{label}</span>
              <input
                value={draft[key]}
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                className="mt-0.5 w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm text-gray-900 outline-none focus:border-primary"
              />
            </label>
          ))}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Discard
            </button>
            <button type="button" onClick={save} className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary/90">
              Save
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-2">
          <dl className="grid gap-x-4 gap-y-0.5 sm:grid-cols-[auto_1fr]">
            {FIELDS.map(([key, label]) => (
              <div key={key} className="contents">
                <dt className="text-gray-500">{label}</dt>
                <dd className="text-gray-900">{order.customer[key] || "—"}</dd>
              </div>
            ))}
          </dl>
          {!cancelled && (
            <button
              type="button"
              onClick={() => setDraft({ recipientAddress: order.customer.recipientAddress, warehouseLocation: order.customer.warehouseLocation })}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Change
            </button>
          )}
        </div>
      )}
    </div>
  );
}
