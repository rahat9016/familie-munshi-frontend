"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid, { CommentGridColumn, CommentGridGroup } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { Button } from "@/src/components/ui/button";
import { RotateCcw, Save } from "lucide-react";
import CurrencyPicker from "./CurrencyPicker";
import { ArticleVariantsProps, VariantGridRow } from "./types";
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
 * the calculated ones back. Like the other review grids: Re-arrange Columns,
 * resizable columns, ⋮ row drag and a comment in every cell (review 31.12.2026).
 */
export default function ArticleVariants({
  blocks,
  currency,
  unitPrice,
  edits,
  comments,
  onEdit,
  onCurrency,
  onSave,
  onReset,
  hasSaved,
  onMoveRows,
  onEditComment,
  onResetComment,
}: ArticleVariantsProps) {
  const shown = withEdits(blocks, edits, unitPrice);
  const totals = totalsOf(shown);
  const dirty = Object.keys(edits).length > 0;

  const allColumns: CommentGridColumn<VariantGridRow>[] = [
    { key: "variant", header: "Article Variant", minWidth: "min-w-32", render: (r) => r.variant || "—", filterValue: (r) => r.variant },
    { key: "colorway", header: "Color", minWidth: "min-w-20", render: (r) => r.colorway, filterValue: (r) => r.colorway },
    { key: "size", header: "Size", minWidth: "min-w-16", render: (r) => r.size, filterValue: (r) => r.size },
    {
      key: "quantity",
      header: "Quantity",
      minWidth: "min-w-24",
      render: (r) => (
        <input
          type="number"
          min={0}
          step={1}
          value={r.quantity}
          aria-label={`Quantity ${r.colorway} ${r.size}`}
          title={r.quantity !== r.calculated ? `Calculated: ${r.calculated}` : undefined}
          onChange={(e) => onEdit(r.id, Math.max(0, Math.round(Number(e.target.value) || 0)))}
          className={`h-7 w-20 rounded border px-1.5 text-xs outline-none focus:border-primary ${
            r.quantity !== r.calculated ? "border-amber-400 bg-amber-50" : "border-light-dark bg-white"
          }`}
        />
      ),
    },
    { key: "price", header: `Unit price (${currency})`, minWidth: "min-w-28", render: () => money(unitPrice) },
  ];
  const layout = useColumnOrder("salesContract.variants", allColumns.map((c) => c.key));
  const columns = layout.order.flatMap((k) => allColumns.filter((c) => c.key === k));

  const rows: VariantGridRow[] = shown.flatMap((b) =>
    b.rows.map((r) => ({ ...r, id: r.key, cellComments: comments[r.key] }))
  );
  const groups: CommentGridGroup[] = shown.map((b) => ({
    key: b.colorway,
    label: `Colorway ${b.colorway}`,
    footer: (
      <span data-testid="variant-total" className="text-xs font-semibold text-secondary">
        Total clr. {b.colorway} · {b.qty.toLocaleString()} pcs · {money(b.value)}
      </span>
    ),
  }));

  return (
    <div data-testid="article-variants" className="pt-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-secondary">
          Article variants · {totals.qty.toLocaleString()} pcs · <CurrencyPicker value={currency} onChange={onCurrency} />{" "}
          {money(totals.value)}
        </p>
        <div className="flex items-center gap-2">
          <RearrangeMenu
            className="h-9"
            order={layout.order}
            labels={Object.fromEntries(allColumns.map((c) => [c.key, c.header]))}
            onChange={layout.setOrder}
            onReset={layout.reset}
          />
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
        <CommentGrid
          columns={columns}
          rows={rows}
          groups={groups}
          groupOf={(r) => r.colorway}
          onMove={(ids, target, after) => onMoveRows(rows.map((r) => r.id), ids, target, after)}
          onColumnMove={layout.move}
          onEditComment={(row, column) => onEditComment(row.id, column.key, column.header)}
          onResetComment={(row, column) => onResetComment(row.id, column.key)}
        />
      )}
    </div>
  );
}
