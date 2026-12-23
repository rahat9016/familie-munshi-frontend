"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { useStoreQtyOf } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { skuStockKey } from "@/src/types/branchBox";
import { ICellComment } from "@/src/types/common/cellComment";
import { IStyleSku } from "@/src/types/styleWorkspace";
import { nowIso, patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { FileText, Layers, Plus, Printer } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { ACTIVE_COLORWAYS } from "../data/mockWorkspaceData";
import { useStyleSizeSetup } from "../hooks/useStyleSizeSetup";
import { updateWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import { moveIds, withComment } from "../Specification/Bom/utils/bomUtils";
import { ArticleRouteParams, articleRoute, colorwayRoute } from "../utils/workspaceUtils";
import { SkuCreateFormType, skuCreateSchema, SkuFormType, skuSchema } from "./Schema";
import SkuCreateModal from "./SkuCreateModal";
import SkuFormModal from "./SkuFormModal";
import { GetSkuColumns } from "./TableColumns/SkuColumns";
import {
  activeMismatches,
  allPairs,
  cellKey,
  emptyCreateForm,
  selectedPairs,
  SkuPair,
  toFormValues,
  toNewSkus,
  withoutExisting,
} from "./utils/skuFormData";
import { buildSkuPdf } from "./utils/skuPdf";
import { lineKey, poQtyBySku } from "../Sourcing/Orders/utils/poUtils";

/** Style → SKUs: one variant per active colorway and size. */
export default function SkusPage({ route }: { route: ArticleRouteParams }) {
  const { articleId } = route;
  const { styleSkus: skus, pos } = useWorkspace(articleId);
  const poQty = poQtyBySku(pos);
  const colorwayItems = useAppSelector((s) => s.colorway.items);
  const { firstName, lastName } = useAppSelector((s) => s.auth.userInformation);
  const user = [firstName, lastName].filter(Boolean).join(" ") || "Super Admin";

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<IStyleSku>();
  const [deleting, setDeleting] = useState<IStyleSku>();
  const [commenting, setCommenting] = useState<{ id: string; key: string; header: string }>();
  const [exporting, setExporting] = useState(false);

  // Rows left by the table filters — that's what PDF / Print export.
  const visibleRef = useRef<IStyleSku[]>([]);
  const trackVisible = useCallback((rows: IStyleSku[]) => {
    visibleRef.current = rows;
  }, []);

  const createMethods = useForm<SkuCreateFormType>({
    resolver: yupResolver(skuCreateSchema),
    defaultValues: emptyCreateForm(),
  });
  const methods = useForm<SkuFormType>({
    resolver: yupResolver(skuSchema),
    defaultValues: toFormValues(),
  });

  const styleColorways = Object.entries(colorwayItems).filter(([, c]) => c.articleIds.includes(articleId));
  const active = [...new Set(styleColorways.filter(([, c]) => c.active).map(([, c]) => c.colorway))];
  // Until the style has its own colorways, use the demo ones (as Samples / Inspections do).
  const colorways = styleColorways.length ? active : ACTIVE_COLORWAYS;
  const { sizes } = useStyleSizeSetup(articleId);
  const existing = skus.map(cellKey);
  const stored = useStoreQtyOf(articleId);

  const patch = (id: string, p: Partial<IStyleSku>) =>
    updateWorkspace(articleId, (ws) => ({
      styleSkus: patchById(ws.styleSkus, id, { ...p, modifiedAt: nowIso(), modifiedBy: user }),
    }));

  /** Creates the missing variants; returns false when there was nothing to add. */
  const create = (pairs: SkuPair[]) => {
    const fresh = withoutExisting(pairs, existing);
    const skipped = pairs.length - fresh.length;
    if (!fresh.length) {
      toast.info("These SKUs already exist — nothing new to create.");
      return false;
    }
    updateWorkspace(articleId, (ws) => ({
      styleSkus: [...ws.styleSkus, ...toNewSkus(fresh, articleId, ws.styleSkus, user)],
    }));
    toast.success(`${fresh.length} SKU(s) created${skipped ? `, ${skipped} already existed` : ""}`);
    return true;
  };

  /**
   * Mass Create SKUs: Active follows the Colorways tab (inactive colorway →
   * unticked, active → ticked), then every missing active colorway × size is
   * added, ticked.
   */
  const massCreate = () => {
    const flips = activeMismatches(skus, colorways);
    const fresh = withoutExisting(allPairs(colorways, sizes), existing);
    if (!flips.length && !fresh.length) {
      toast.info("SKUs already match the active colorways — nothing to change.");
      return;
    }
    const now = nowIso();
    const flipIds = new Set(flips.map((s) => s.id));
    updateWorkspace(articleId, (ws) => {
      const synced = ws.styleSkus.map((s) =>
        flipIds.has(s.id) ? { ...s, active: !s.active, modifiedAt: now, modifiedBy: user } : s
      );
      return { styleSkus: [...synced, ...toNewSkus(fresh, articleId, synced, user)] };
    });
    const off = flips.filter((s) => s.active).length;
    const on = flips.length - off;
    toast.success(
      [
        fresh.length && `${fresh.length} SKU(s) created`,
        off && `${off} deactivated (colorway inactive)`,
        on && `${on} re-activated`,
      ]
        .filter(Boolean)
        .join(", ")
    );
  };

  const onCreate = (data: SkuCreateFormType, andNew: boolean) => {
    if (!create(selectedPairs(data, colorways, sizes))) return;
    createMethods.reset(emptyCreateForm());
    if (!andNew) setCreating(false);
  };

  const openEdit = (sku: IStyleSku) => {
    methods.reset(toFormValues(sku));
    setEditing(sku);
  };

  const onUpdate = (data: SkuFormType) => {
    if (!editing) return;
    const others = skus.filter((s) => s.id !== editing.id);
    if (others.some((s) => cellKey(s) === cellKey(data))) {
      methods.setError("size", { message: `${data.colorway} / ${data.size} already has a SKU` });
      return;
    }
    if (others.some((s) => s.styleSku === data.styleSku)) {
      methods.setError("styleSku", { message: "This Style SKU is already used" });
      return;
    }
    patch(editing.id, data);
    toast.success("SKU updated");
    setEditing(undefined);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    updateWorkspace(articleId, (ws) => ({ styleSkus: ws.styleSkus.filter((s) => s.id !== deleting.id) }));
    toast.success("SKU deleted");
    setDeleting(undefined);
  };

  const setComment = (id: string, key: string, comment: ICellComment | null) =>
    updateWorkspace(articleId, (ws) => ({
      styleSkus: ws.styleSkus.map((s) =>
        s.id === id ? { ...s, cellComments: withComment(s.cellComments, key, comment) } : s
      ),
    }));

  const allColumns = GetSkuColumns({
    isColorwayActive: (colorway) => colorways.includes(colorway),
    colorwayHref: (colorway) => {
      const code = styleColorways.find(([, c]) => c.colorway === colorway)?.[0];
      return code && colorwayRoute(route, code);
    },
    storeQty: (s) => stored[skuStockKey({ articleId, colorway: s.colorway, size: s.size })] ?? 0,
    orderQty: (s) => s.totalOrderQty + (poQty[lineKey(s.colorway, s.size)] ?? 0),
    onToggleActive: (s) => patch(s.id, { active: !s.active }),
    onEdit: openEdit,
    onDelete: setDeleting,
  });
  // "Actions" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("skus", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((key) => allColumns.filter((c) => c.key === key));
  const commented = skus.find((s) => s.id === commenting?.id);

  /** The visible rows as a PDF in a new tab; `print` opens the print dialog. */
  const openPdf = async (print: boolean) => {
    const rows = visibleRef.current;
    if (!rows.length) {
      toast.info("No SKUs to export.");
      return;
    }
    // Open the tab right away — browsers block pop-ups opened after an await.
    const tab = window.open("", "_blank");
    setExporting(true);
    try {
      const pdf = await buildSkuPdf(rows, columns, articleId);
      if (print) pdf.autoPrint();
      if (tab) {
        tab.location.href = String(pdf.output("bloburl"));
      } else {
        pdf.save(`SKUs-${articleId}.pdf`);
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
    <div>
      {/* clip, not hidden: hidden would trap the sticky scroll arrows */}
      <section className="overflow-clip rounded-lg border border-light-dark bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-4 py-3">
          <Button
            disabled={!colorways.length}
            onClick={() => {
              createMethods.reset(emptyCreateForm());
              setCreating(true);
            }}
            className="h-11 gap-1.5 bg-primary text-white hover:bg-primary/90"
          >
            <Plus className="size-4" /> New Style SKU
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" disabled={exporting} onClick={() => void openPdf(false)} className="h-11 gap-1.5">
              <FileText className="size-4" /> PDF
            </Button>
            <Button variant="outline" disabled={exporting} onClick={() => void openPdf(true)} className="h-11 gap-1.5">
              <Printer className="size-4" /> Print
            </Button>
            <Button
              variant="outline"
              disabled={!colorways.length && !skus.length}
              onClick={massCreate}
              title="Create a SKU for every active colorway and size; SKUs of inactive colorways are unticked"
              className="h-11 gap-1.5"
            >
              <Layers className="size-4" /> Mass Create SKUs
            </Button>
            <RearrangeMenu
              order={layout.order}
              labels={{
                ...Object.fromEntries(movable.map((c) => [c.key, c.header])),
                active: "Active (SKU)",
                colorwayActive: "Active (Colorway)",
              }}
              onChange={layout.setOrder}
              onReset={layout.reset}
            />
          </div>
        </header>
        {!colorways.length && (
          <p className="border-b border-light-dark bg-amber-50 px-4 py-3 text-sm text-secondary">
            SKUs are made from the style&apos;s active colorways, and this style has none active.{" "}
            <Link href={articleRoute(route, "Colorways")} className="font-semibold text-primary hover:underline">
              Open Colorways
            </Link>
          </p>
        )}
        <CommentGrid
          columns={columns}
          rows={skus}
          emptyMessage="No SKUs yet"
          showCount
          onVisibleChange={trackVisible}
          onMove={(ids, targetId, after) =>
            updateWorkspace(articleId, (ws) => ({ styleSkus: moveIds(ws.styleSkus, ids, targetId, after) }))
          }
          onColumnMove={layout.move}
          onEditComment={(row, column) =>
            setCommenting({ id: row.id, key: column.key, header: column.header })
          }
          onResetComment={(row, column) => setComment(row.id, column.key, null)}
        />
      </section>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.styleSku}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(commenting.id, commenting.key, commentText(c.html) || c.color ? c : null);
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <FormProvider {...createMethods}>
        <SkuCreateModal
          isOpen={creating}
          colorways={colorways}
          sizes={sizes}
          existing={existing}
          onSubmit={onCreate}
          onCancel={() => setCreating(false)}
        />
      </FormProvider>

      <FormProvider {...methods}>
        <SkuFormModal
          isOpen={!!editing}
          articleId={articleId}
          colorways={colorways}
          sizes={sizes}
          onSubmit={onUpdate}
          onCancel={() => setEditing(undefined)}
        />
      </FormProvider>

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title="Delete SKU?"
        description={`${deleting?.styleSku ?? "This SKU"} will be removed.`}
      />
    </div>
  );
}
