"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { ISupplierPo } from "@/src/types/styleWorkspace";
import { patchById } from "@/src/utils/createLocalStore";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import SectionCard, { InfoGrid } from "../../shared/SectionCard";
import { moveIds, withComment } from "../../Specification/Bom/utils/bomUtils";
import { shortDate } from "../../utils/workspaceUtils";
import PoDetail from "./PoDetail/PoDetail";
import { GetSupplierPoColumns } from "./TableColumns/SupplierPoColumns";
import { CommentTarget } from "./types";
import { customerPoCount, livePos, newPo, nextPoNumber, orderQtyOf } from "./utils/poUtils";

/**
 * Sourcing → Orders: totals + Supplier POs. A PO number opens its Style SKUs,
 * where each SKU's Total Order Qty is typed (client review 20.12.2026).
 * Website Custom-Teamwear orders add their PO here by themselves.
 */
export default function OrdersPage({ articleId }: { articleId: string }) {
  const { pos } = useWorkspace(articleId);
  const colorwayItems = useAppSelector((s) => s.colorway.items);
  const [openId, setOpenId] = useState<string>();
  const [deleting, setDeleting] = useState<ISupplierPo>();
  const [commenting, setCommenting] = useState<CommentTarget>();

  const patch = (id: string, p: Partial<ISupplierPo>) =>
    updateWorkspace(articleId, (ws) => ({ pos: patchById(ws.pos, id, p) }));

  const marketingName = (colorway: string) => {
    const all = Object.values(colorwayItems).filter((c) => c.colorway === colorway);
    const own = all.find((c) => c.articleIds.includes(articleId)) ?? all[0];
    return own?.name || colorway;
  };

  const live = livePos(pos);
  const dated = live.map((p) => p.targetDate).filter(Boolean).sort();
  const total = live.reduce((s, p) => s + orderQtyOf(p), 0);

  const addPo = () => {
    updateWorkspace(articleId, (ws) => ({ pos: [...ws.pos, newPo(ws.pos)] }));
    toast.success(`PO ${nextPoNumber(pos)} added`);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    updateWorkspace(articleId, (ws) => ({ pos: ws.pos.filter((p) => p.id !== deleting.id) }));
    toast.success(`PO ${deleting.po} deleted`);
    setDeleting(undefined);
  };

  const allColumns = GetSupplierPoColumns({
    onOpen: (po) => setOpenId(po.id),
    onPatch: (po, p) => patch(po.id, p),
    onDelete: setDeleting,
  });
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("supplierPos", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((key) => allColumns.filter((c) => c.key === key));

  const open = pos.find((p) => p.id === openId);
  if (open) return <PoDetail articleId={articleId} po={open} marketingName={marketingName} onBack={() => setOpenId(undefined)} />;

  const commented = pos.find((p) => p.id === commenting?.id);

  return (
    <div className="space-y-4">
      <SectionCard title="Totals" bodyClassName="p-4">
        <InfoGrid
          cols={2}
          rows={[
            { label: "Number of Supplier POs", value: String(pos.length) },
            { label: "Earliest Target Date", value: shortDate(dated[0]) },
            { label: "Total Order Volume", value: total.toLocaleString() },
            { label: "Number of Customer POs", value: String(customerPoCount(pos)) },
          ]}
        />
      </SectionCard>

      {/* clip, not hidden: hidden would trap the sticky scroll arrows */}
      <section className="overflow-clip rounded-lg border border-light-dark bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-4 py-3">
          <h2 className="text-base font-semibold text-secondary">Supplier POs</h2>
          <div className="flex flex-wrap items-center gap-3">
            <RearrangeMenu
              order={layout.order}
              labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
              onChange={layout.setOrder}
              onReset={layout.reset}
            />
            <button
              type="button"
              onClick={addPo}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-semibold text-white hover:bg-primary/90"
            >
              <Plus className="size-4" /> Add PO
            </button>
          </div>
        </header>
        <CommentGrid
          columns={columns}
          rows={pos}
          emptyMessage="No Supplier POs yet"
          showCount
          onMove={(ids, targetId, after) =>
            updateWorkspace(articleId, (ws) => ({ pos: moveIds(ws.pos, ids, targetId, after) }))
          }
          onColumnMove={layout.move}
          onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
          onResetComment={(row, column) => patch(row.id, { cellComments: withComment(row.cellComments, column.key, null) })}
        />
      </section>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · PO ${commented.po}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            patch(commented.id, {
              cellComments: withComment(commented.cellComments, commenting.key, commentText(c.html) || c.color ? c : null),
            });
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title={`Delete PO ${deleting?.po ?? ""}?`}
        description="Its quantities are taken off the style's SKUs."
      />
    </div>
  );
}
