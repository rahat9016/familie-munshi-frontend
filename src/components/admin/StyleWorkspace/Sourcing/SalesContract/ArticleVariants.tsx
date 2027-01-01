"use client";

import { Button } from "@/src/components/ui/button";
import { RotateCcw, Save } from "lucide-react";
import CurrencyPicker from "./CurrencyPicker";
import { ArticleVariantsProps } from "./types";
import { money, totalsOf, VariantBlock } from "./utils/salesContractData";

/** Blocks with the unsaved edits applied, so totals update while typing. */
const withEdits = (blocks: VariantBlock[], edits: Record<string, number>, unitPrice: number) =>
  blocks.map((b) => {
    const rows = b.rows.map((r) => (r.key in edits ? { ...r, quantity: edits[r.key] } : r));
    const qty = rows.reduce((s, r) => s + r.quantity, 0);
    return { ...b, rows, qty, value: qty * unitPrice };
  });

/**
 * Article variants: Total Order Qty − Total Store Qty per active SKU (only
 * positive ones). Quantities can be changed; Save keeps them, Re-set brings
 * the calculated ones back.
 */
export default function ArticleVariants({
  blocks,
  currency,
  unitPrice,
  edits,
  onEdit,
  onCurrency,
  onSave,
  onReset,
  hasSaved,
}: ArticleVariantsProps) {
  const shown = withEdits(blocks, edits, unitPrice);
  const totals = totalsOf(shown);
  const dirty = Object.keys(edits).length > 0;

  return (
    <div data-testid="article-variants" className="pt-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-secondary">
          Article variants · {totals.qty.toLocaleString()} pcs · <CurrencyPicker value={currency} onChange={onCurrency} />{" "}
          {money(totals.value)}
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onReset} disabled={!dirty && !hasSaved} className="cursor-pointer">
            <RotateCcw className="size-3.5" /> Re-set
          </Button>
          <Button type="button" size="sm" onClick={onSave} disabled={!dirty} className="cursor-pointer">
            <Save className="size-3.5" /> Save
          </Button>
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="rounded-md border border-dashed border-light-dark p-3 text-xs text-secondary-gary">
          No open quantity: every active SKU has Total Order Qty − Total Store Qty of 0 or less.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-xs">
            <thead className="bg-[#E3E8F2] text-left">
              <tr>
                {["Article Variant", "Color", "Size", "Quantity", `Unit price (${currency})`].map((h) => (
                  <th key={h} className="px-2 py-1.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((b) => [
                ...b.rows.map((r) => (
                  <tr key={r.key} className="border-b border-light-dark/60">
                    <td className="px-2 py-1">{r.variant || "—"}</td>
                    <td className="px-2 py-1">{r.colorway}</td>
                    <td className="px-2 py-1">{r.size}</td>
                    <td className="px-2 py-0.5">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={r.quantity}
                        aria-label={`Quantity ${r.colorway} ${r.size}`}
                        title={r.quantity !== r.calculated ? `Calculated: ${r.calculated}` : undefined}
                        onChange={(e) => onEdit(r.key, Math.max(0, Math.round(Number(e.target.value) || 0)))}
                        className={`h-7 w-20 rounded border px-1.5 text-xs outline-none focus:border-primary ${
                          r.quantity !== r.calculated ? "border-amber-400 bg-amber-50" : "border-light-dark bg-white"
                        }`}
                      />
                    </td>
                    <td className="px-2 py-1">{money(unitPrice)}</td>
                  </tr>
                )),
                <tr key={`${b.colorway}-total`} className="bg-light font-semibold">
                  <td className="px-2 py-1" colSpan={3}>Total clr. {b.colorway}</td>
                  <td className="px-2 py-1">{b.qty.toLocaleString()}</td>
                  <td className="px-2 py-1">{money(b.value)}</td>
                </tr>,
              ])}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
