"use client";

import { useStoreQtyOf } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { Button } from "@/src/components/ui/button";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { skuStockKey } from "@/src/types/branchBox";
import { ISupplierPo } from "@/src/types/styleWorkspace";
import { patchById } from "@/src/utils/createLocalStore";
import { ArrowLeft, FileText, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { ACTIVE_COLORWAYS } from "../../../data/mockWorkspaceData";
import { getWorkspace, updateWorkspace, useWorkspace } from "../../../hooks/useWorkspaceStore";
import { moveIds, withComment } from "../../../Specification/Bom/utils/bomUtils";
import { CommentTarget, PoDetailProps, PoSkuRow } from "../types";
import { buildPoPdf } from "../utils/poPdf";
import { customerNumberFor, lineKey, linesPatch, orderQtyOf } from "../utils/poUtils";
import PoHeader from "./PoHeader";
import { GetPoSkuColumns } from "./TableColumns/PoSkuColumns";

/** One Supplier PO: customer details, Order Qty per colorway and its active Style SKUs. */
export default function PoDetail({ articleId, po, marketingName, onBack }: PoDetailProps) {
  const { styleSkus } = useWorkspace(articleId);
  const colorwayItems = useAppSelector((s) => s.colorway.items);
  const stored = useStoreQtyOf(articleId);
  const [commenting, setCommenting] = useState<CommentTarget>();
  const [exporting, setExporting] = useState(false);

  const patch = (p: Partial<ISupplierPo> | ((current: ISupplierPo) => Partial<ISupplierPo>)) =>
    updateWorkspace(articleId, (ws) => {
      const current = ws.pos.find((x) => x.id === po.id);
      return current ? { pos: patchById(ws.pos, po.id, typeof p === "function" ? p(current) : p) } : {};
    });

  // A PO typed in here counts its first save as the customer's first order:
  // later changes show as Order Extension (+20 / -15).
  useEffect(
    () => () => {
      const latest = getWorkspace(articleId).pos.find((x) => x.id === po.id);
      if (latest && latest.firstOrderQty === undefined && !latest.orderNumber && orderQtyOf(latest) > 0)
        updateWorkspace(articleId, (ws) => ({ pos: patchById(ws.pos, po.id, { firstOrderQty: orderQtyOf(latest) }) }));
    },
    [articleId, po.id]
  );

  const styleColorways = Object.values(colorwayItems).filter((c) => c.articleIds.includes(articleId));
  const activeColorways = styleColorways.length
    ? styleColorways.filter((c) => c.active).map((c) => c.colorway)
    : ACTIVE_COLORWAYS;

  const order = po.skuOrder ?? [];
  const rank = (id: string) => {
    const at = order.indexOf(id);
    return at === -1 ? Number.MAX_SAFE_INTEGER : at;
  };
  const rows: PoSkuRow[] = styleSkus
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => s.active)
    .sort((a, b) => rank(a.s.id) - rank(b.s.id) || a.i - b.i)
    .map(({ s }) => ({
      ...s,
      poQty: po.lines?.[lineKey(s.colorway, s.size)] ?? 0,
      storeQty: stored[skuStockKey({ articleId, colorway: s.colorway, size: s.size })] ?? 0,
      marketingName: marketingName(s.colorway),
      colorwayActive: activeColorways.includes(s.colorway),
      cellComments: po.skuComments?.[s.id],
    }));

  const setQty = (row: PoSkuRow, qty: number) =>
    patch((current) => {
      const lines = { ...current.lines, [lineKey(row.colorway, row.size)]: qty };
      if (!qty) delete lines[lineKey(row.colorway, row.size)];
      return linesPatch(lines);
    });

  const setText = (key: "customerName" | "recipientAddress" | "warehouseLocation" | "contactNumber" | "email", value: string) =>
    patch((current) => {
      const next = { ...current, [key]: value };
      if (key !== "customerName" && key !== "email") return { [key]: value };
      // A known customer keeps their number; a new one gets the next.
      const customerNumber =
        customerNumberFor(getWorkspace(articleId).pos, { email: next.email, customerName: next.customerName }, current.id) ??
        current.customerNumber;
      return { [key]: value, customerNumber };
    });

  const setComments = (skuId: string, comments: ReturnType<typeof withComment>) =>
    patch((current) => ({ skuComments: { ...current.skuComments, [skuId]: comments } }));

  const allColumns = GetPoSkuColumns({ onQty: setQty });
  const layout = useColumnOrder("poSkus", allColumns.map((c) => c.key));
  const columns = layout.order.flatMap((key) => allColumns.filter((c) => c.key === key));
  const commented = rows.find((r) => r.id === commenting?.id);

  const openPdf = async (print: boolean) => {
    // Open the tab right away — browsers block pop-ups opened after an await.
    const tab = window.open("", "_blank");
    setExporting(true);
    try {
      const pdf = await buildPoPdf(po, rows, columns, articleId, marketingName);
      if (print) pdf.autoPrint();
      if (tab) {
        tab.location.href = String(pdf.output("bloburl"));
      } else {
        pdf.save(`PO-${po.po}-${articleId}.pdf`);
        toast.info("Pop-ups are blocked, so the PDF was downloaded instead.");
      }
    } catch {
      tab?.close();
      toast.error("Couldn't create the PDF");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-light-dark bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-light-dark px-3 py-1.5 text-sm font-semibold text-secondary hover:bg-light"
            >
              <ArrowLeft className="size-4" /> Supplier POs
            </button>
            <h2 className="text-base font-semibold text-secondary">Supplier PO {po.po}</h2>
            {po.cancelled && (
              <span className="rounded bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white">
                Order cancelled by the customer
              </span>
            )}
          </div>
          {po.orderNumber && <span className="text-xs text-secondary-gary">Website order {po.orderNumber}</span>}
        </header>
        <div className="p-4">
          <PoHeader
            po={po}
            marketingName={marketingName}
            onText={setText}
            onDate={(key, value) => patch({ [key]: value })}
          />
        </div>
      </section>

      {/* clip, not hidden: hidden would trap the sticky scroll arrows */}
      <section className="overflow-clip rounded-lg border border-light-dark bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-4 py-3">
          <h3 className="text-sm font-semibold text-secondary">Active Style SKUs</h3>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" disabled={exporting} onClick={() => void openPdf(false)} className="h-11 gap-1.5">
              <FileText className="size-4" /> PDF
            </Button>
            <Button variant="outline" disabled={exporting} onClick={() => void openPdf(true)} className="h-11 gap-1.5">
              <Printer className="size-4" /> Print
            </Button>
            <RearrangeMenu
              order={layout.order}
              labels={{
                ...Object.fromEntries(allColumns.map((c) => [c.key, c.header])),
                active: "Active (SKU)",
                colorwayActive: "Active (Colorway)",
              }}
              onChange={layout.setOrder}
              onReset={layout.reset}
            />
          </div>
        </header>
        <CommentGrid
          columns={columns}
          rows={rows}
          emptyMessage="This style has no active SKUs — create them on the SKUs tab."
          showCount
          onMove={(ids, targetId, after) =>
            patch({ skuOrder: moveIds(rows, ids, targetId, after).map((r) => r.id) })
          }
          onColumnMove={layout.move}
          onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
          onResetComment={(row, column) => setComments(row.id, withComment(row.cellComments, column.key, null))}
        />
      </section>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.styleSku} · PO ${po.po}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComments(
              commented.id,
              withComment(commented.cellComments, commenting.key, commentText(c.html) || c.color ? c : null)
            );
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}
    </div>
  );
}
