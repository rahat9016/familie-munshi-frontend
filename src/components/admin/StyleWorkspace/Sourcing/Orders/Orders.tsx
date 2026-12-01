"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { ISupplierPo } from "@/src/types/styleWorkspace";
import { newLocalId, patchById } from "@/src/utils/createLocalStore";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import SectionCard, { InfoGrid } from "../../shared/SectionCard";
import { shortDate } from "../../utils/workspaceUtils";

const TH = "border-b border-light-dark px-3 py-2 text-xs font-semibold text-secondary";
const TD = "border-b border-light-dark/60 px-2 py-1 text-xs text-secondary";

const DateCell = ({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) => (
  <input
    type="date"
    aria-label={label}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="h-8 rounded-md border border-transparent bg-transparent px-1 text-xs text-secondary hover:border-light-dark focus:border-primary focus:outline-none"
  />
);

/** Sourcing → Orders: totals + supplier POs (PDF p.23). Actual TA feeds Issues. */
export default function OrdersPage({ articleId }: { articleId: string }) {
  const { pos } = useWorkspace(articleId);
  const patch = (id: string, p: Partial<ISupplierPo>) =>
    updateWorkspace(articleId, (ws) => ({ pos: patchById(ws.pos, id, p) }));

  const dated = pos.map((p) => p.targetDate).filter(Boolean).sort();
  const total = pos.reduce((s, p) => s + p.orderQty, 0);

  const addPo = () => {
    const next = String(Math.max(0, ...pos.map((p) => Number(p.po) || 0)) + 1);
    updateWorkspace(articleId, (ws) => ({
      pos: [...ws.pos, { id: newLocalId("po"), po: next, targetDate: "", confirmedDate: "", actualTa: "", orderQty: 0, orderExtension: 0 }],
    }));
    toast.success(`PO ${next} added`);
  };

  return (
    <div className="space-y-4">
      <SectionCard title="Totals" bodyClassName="p-4">
        <InfoGrid
          cols={2}
          rows={[
            { label: "Number of Supplier POs", value: String(pos.length) },
            { label: "Earliest Target Date", value: shortDate(dated[0]) },
            { label: "Total Order Volume", value: total.toLocaleString() },
            { label: "Number of Customer POs", value: "0" },
          ]}
        />
      </SectionCard>

      <SectionCard
        title="Supplier POs"
        actions={
          <button type="button" onClick={addPo} className="inline-flex h-8 items-center gap-1 rounded-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90">
            <Plus className="size-3.5" /> Add PO
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] border-collapse">
            <thead className="bg-[#E3E8F2] text-left">
              <tr>
                <th className={TH}>Supplier PO</th>
                <th className={TH}>Target Date</th>
                <th className={TH}>Confirmed Date</th>
                <th className={TH}>Actual TA</th>
                <th className={`${TH} text-right`}>Order Qty</th>
                <th className={`${TH} text-right`}>Order Extension</th>
                <th className={TH} />
              </tr>
            </thead>
            <tbody>
              {pos.map((p) => (
                <tr key={p.id} className="hover:bg-light/40">
                  <td className={`${TD} text-primary`}>{p.po}</td>
                  <td className={TD}><DateCell label={`Target date ${p.po}`} value={p.targetDate} onChange={(targetDate) => patch(p.id, { targetDate })} /></td>
                  <td className={TD}><DateCell label={`Confirmed date ${p.po}`} value={p.confirmedDate} onChange={(confirmedDate) => patch(p.id, { confirmedDate })} /></td>
                  <td className={TD}><DateCell label={`Actual TA ${p.po}`} value={p.actualTa} onChange={(actualTa) => patch(p.id, { actualTa })} /></td>
                  <td className={TD}>
                    <InlineTextCell numeric align="center" value={String(p.orderQty)} onCommit={(v) => patch(p.id, { orderQty: Math.max(0, Math.round(Number(v) || 0)) })} />
                  </td>
                  <td className={`${TD} text-right`}>{p.orderExtension.toFixed(4)}</td>
                  <td className={`${TD} w-8`}>
                    <button type="button" aria-label={`Delete PO ${p.po}`} onClick={() => updateWorkspace(articleId, (ws) => ({ pos: ws.pos.filter((x) => x.id !== p.id) }))} className="text-secondary-gary hover:text-rose-500">
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
