"use client";

import { Users } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { ProductDetail } from "./detailTypes";

export interface BulkEntry {
  colorId: string;
  size: string;
  qty: number;
}

/**
 * Custom-Teamwear: one quantity per colour and size, added to the bag in one go.
 * At checkout the order becomes a Supplier PO of the style (Sourcing → Orders).
 */
export default function TeamwearBulkOrder({
  product,
  onAdd,
}: {
  product: ProductDetail;
  onAdd: (entries: BulkEntry[]) => void;
}) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const key = (colorId: string, size: string) => `${colorId}|${size}`;
  const total = Object.values(qty).reduce((s, q) => s + q, 0);
  const sizes = product.sizes.length ? product.sizes.map((s) => s.label) : ["One size"];

  const add = () => {
    const entries = Object.entries(qty)
      .filter(([, q]) => q > 0)
      .map(([k, q]) => {
        const [colorId, size] = [k.slice(0, k.indexOf("|")), k.slice(k.indexOf("|") + 1)];
        return { colorId, size, qty: q };
      });
    if (!entries.length) {
      toast.error("Type a quantity for at least one colour and size");
      return;
    }
    onAdd(entries);
    setQty({});
  };

  return (
    <section className="mt-5 rounded-xl border border-gray-200 p-3" aria-label="Team bulk order">
      <p className="flex items-center gap-2 text-sm font-semibold text-secondary">
        <Users size={16} /> Team bulk order
      </p>
      <p className="mt-0.5 text-xs text-gray-500">Type how many pieces you need of each colour and size.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="p-1 text-left font-medium text-gray-500">Colour</th>
              {sizes.map((s) => (
                <th key={s} className="p-1 text-center font-medium text-gray-500">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {product.colors.map((c) => (
              <tr key={c.id} className="border-t border-gray-100">
                <td className="whitespace-nowrap p-1 pr-2 font-medium text-secondary">{c.label || "—"}</td>
                {sizes.map((s) => (
                  <td key={s} className="p-1">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      aria-label={`${c.label} ${s} quantity`}
                      value={qty[key(c.id, s)] || ""}
                      placeholder="0"
                      onChange={(e) => {
                        const n = Math.max(0, Math.min(99999, Math.floor(Number(e.target.value) || 0)));
                        setQty((q) => ({ ...q, [key(c.id, s)]: n }));
                      }}
                      className="h-9 w-14 rounded-md border border-gray-300 text-center text-sm focus:border-primary focus:outline-none"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        onClick={add}
        className="mt-3 flex h-11 w-full items-center justify-center rounded-full bg-secondary text-sm font-semibold text-white hover:opacity-90"
      >
        Add {total || ""} {total === 1 ? "piece" : "pieces"} to bag
      </button>
    </section>
  );
}
