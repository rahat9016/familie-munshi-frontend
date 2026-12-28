"use client";

import { useStoreQtyOf } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import { skuStockKey } from "@/src/types/branchBox";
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
 * Bulk-order styles: at checkout the order becomes a Supplier PO of the style
 * (Sourcing → Orders). Other styles sell from the Branch Boxes: a colour and
 * size with none left is "Sold Out" (client review 27.12.2026).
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
  const sizes = product.sizes.length
    ? product.sizes.map((s) => s.label)
    : ["One size"];
  const stock = useStoreQtyOf(product.articleNumber ?? "");
  /**
   * Pieces left in the Branch Boxes; no limit for bulk orders.
   * No `{ size }` shorthand here: the production minifier inlines this into
   * the row loop and left a bare `size` behind ("size is not defined").
   */
  const left = (colorway: string | undefined, sizeLabel: string) =>
    product.bulkOrder
      ? Infinity
      : (stock[
          skuStockKey({
            articleId: product.articleNumber ?? "",
            colorway: colorway ?? "",
            size: sizeLabel,
          })
        ] ?? 0);

  const add = () => {
    const entries = Object.entries(qty)
      .filter(([, q]) => q > 0)
      .map(([k, q]) => {
        const [colorId, size] = [
          k.slice(0, k.indexOf("|")),
          k.slice(k.indexOf("|") + 1),
        ];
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
    <section
      className="mt-5 rounded-xl border border-gray-200 p-3"
      aria-label="Team bulk order"
    >
      <p className="flex items-center gap-2 text-sm font-semibold text-secondary">
        <Users size={16} /> Team bulk order
      </p>
      <p className="mt-0.5 text-xs text-gray-500">
        Type how many pieces you need of each colour and size.
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="p-1 text-left font-medium text-gray-500">
                Colour
              </th>
              {sizes.map((s) => (
                <th
                  key={s}
                  className="p-1 text-center font-medium text-gray-500"
                >
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {product.colors.map((c) => (
              <tr key={c.id} className="border-t border-gray-100">
                <td className="whitespace-nowrap p-1 pr-2 font-medium text-secondary">
                  {c.label || "—"}
                </td>
                {sizes.map((s) => {
                  const max = left(c.colorway, s);
                  return (
                    <td key={s} className="p-1">
                      {max <= 0 ? (
                        <span className="flex h-9 w-14 items-center justify-center rounded-md border border-red-300 bg-red-50 text-center text-[10px] font-semibold uppercase leading-tight text-red-600">
                          Sold Out
                        </span>
                      ) : (
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          step={1}
                          aria-label={`${c.label} ${s} quantity`}
                          value={qty[key(c.id, s)] || ""}
                          placeholder="0"
                          title={
                            Number.isFinite(max) ? `${max} left` : undefined
                          }
                          onChange={(e) => {
                            const n = Math.max(
                              0,
                              Math.min(
                                99999,
                                max,
                                Math.floor(Number(e.target.value) || 0)
                              )
                            );
                            setQty((q) => ({ ...q, [key(c.id, s)]: n }));
                          }}
                          className="h-9 w-14 rounded-md border border-gray-300 text-center text-sm focus:border-primary focus:outline-none"
                        />
                      )}
                    </td>
                  );
                })}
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
