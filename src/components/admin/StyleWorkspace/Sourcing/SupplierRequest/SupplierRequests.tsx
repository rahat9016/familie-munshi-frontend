"use client";

import { useUrlParam } from "@/src/hooks/useUrlParam";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { ISupplierRequest, SR_TYPES } from "@/src/types/styleWorkspace";
import { patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { ChevronDown, ChevronRight, FileText, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { seedDataSheets } from "../../data/mockSourcingData";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import SectionCard from "../../shared/SectionCard";
import StatusPill from "../../shared/StatusPill";
import { downloadPdf } from "../../utils/pdfUtils";
import SupplierRequestDetail from "./Detail/SupplierRequestDetail";
import { SupplierRequestFormType, supplierRequestSchema } from "./Schema";
import SupplierRequestModal from "./SupplierRequestModal";
import { allDataSheets, toFormValues, toSupplierRequest } from "./utils/supplierRequestFormData";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary whitespace-nowrap";
const TD = "border-b border-light-dark/60 px-3 py-2 text-xs text-secondary";

/** Sourcing → Supplier Request: requests grouped by SR type (PDF p.24). */
export default function SupplierRequestsPage({ articleId }: { articleId: string }) {
  const { supplierRequests, samples, reviews } = useWorkspace(articleId);
  const [openId, setOpenId] = useUrlParam("request", ["view", "package", "packageTab"]);
  const [modal, setModal] = useState(false);
  const [deleting, setDeleting] = useState<ISupplierRequest>();
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const methods = useForm<SupplierRequestFormType>({ resolver: yupResolver(supplierRequestSchema), defaultValues: toFormValues() });

  const dataSheets = useMemo(() => allDataSheets(seedDataSheets(articleId), reviews), [articleId, reviews]);
  const patch = (id: string, p: Partial<ISupplierRequest>) =>
    updateWorkspace(articleId, (ws) => ({ supplierRequests: patchById(ws.supplierRequests, id, p) }));

  const open = supplierRequests.find((s) => s.id === openId);
  if (open) {
    return (
      <SupplierRequestDetail
        articleId={articleId}
        sr={open}
        samples={samples}
        dataSheets={dataSheets}
        onChange={(p) => patch(open.id, p)}
        onBack={() => setOpenId(undefined)}
      />
    );
  }

  const onSubmit = (d: SupplierRequestFormType, mode: "save" | "new" | "go") => {
    if (supplierRequests.some((s) => s.name.toLowerCase() === d.name.trim().toLowerCase())) {
      methods.setError("name", { message: "A supplier request with this name already exists" });
      return;
    }
    const sr = toSupplierRequest(d, dataSheets);
    updateWorkspace(articleId, (ws) => ({ supplierRequests: [...ws.supplierRequests, sr] }));
    toast.success(`Supplier request "${sr.name}" created`);
    methods.reset(toFormValues());
    if (mode !== "new") setModal(false);
    if (mode === "go") setOpenId(sr.id);
  };

  return (
    <SectionCard
      title="Supplier Requests"
      actions={
        <button
          type="button"
          onClick={() => {
            methods.reset(toFormValues());
            setModal(true);
          }}
          className="inline-flex h-9 items-center gap-1 rounded-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90"
        >
          <Plus className="size-3.5" /> New Supplier Request
        </button>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[64rem] border-collapse">
          <thead className="bg-[#E3E8F2]">
            <tr>{["Supplier Request", "Supplier Request Type", "SR Type", "SR Status", "State", "Suppliers", "Supplier Request Template", "Data Package Template", "Requester", "PDF", ""].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {SR_TYPES.filter((t) => supplierRequests.some((s) => s.srType === t)).map((type) => {
              const rows = supplierRequests.filter((s) => s.srType === type);
              const isOpen = !collapsed.has(type);
              return [
                <tr key={type} className="bg-light/70">
                  <td colSpan={11} className="px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => setCollapsed((c) => { const n = new Set(c); if (n.has(type)) n.delete(type); else n.add(type); return n; })}
                      className="flex items-center gap-1 text-xs font-semibold text-secondary"
                    >
                      {isOpen ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                      {type} ({rows.length})
                    </button>
                  </td>
                </tr>,
                ...(isOpen
                  ? rows.map((s) => (
                      <tr key={s.id} className="hover:bg-light/40">
                        <td className={TD}>
                          <button type="button" onClick={() => setOpenId(s.id)} className="text-left text-primary hover:underline">{s.name}</button>
                        </td>
                        <td className={TD}>{s.srType}</td>
                        <td className={TD}>{s.srType === "Proto" ? "" : s.srType}</td>
                        <td className={TD}>{s.srStatus}</td>
                        <td className={TD}><StatusPill value={s.state} /></td>
                        <td className={TD}>{s.supplier}</td>
                        <td className={`${TD} text-primary`}>{s.template}</td>
                        <td className={TD}>{s.dataPackageTemplate}</td>
                        <td className={`${TD} text-primary`}>{s.requester}</td>
                        <td className={TD}>
                          {s.pdf && (
                            <button type="button" title={s.pdf.name} onClick={() => void downloadPdf(s.pdf!)} className="text-rose-600">
                              <FileText className="size-4" />
                            </button>
                          )}
                        </td>
                        <td className={`${TD} w-8`}>
                          <button type="button" aria-label={`Delete ${s.name}`} onClick={() => setDeleting(s)} className="text-secondary-gary hover:text-rose-500">
                            <Trash2 className="size-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  : []),
              ];
            })}
            {supplierRequests.length === 0 && (
              <tr><td colSpan={11} className="p-10 text-center text-sm text-secondary-gary">No supplier requests yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <FormProvider {...methods}>
        <SupplierRequestModal isOpen={modal} articleId={articleId} onSubmit={onSubmit} onCancel={() => setModal(false)} />
      </FormProvider>
      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) updateWorkspace(articleId, (ws) => ({ supplierRequests: ws.supplierRequests.filter((s) => s.id !== deleting.id) }));
          setDeleting(undefined);
        }}
        title={`Delete "${deleting?.name ?? ""}"?`}
        description="The request, its data package and PDF will be removed. Samples stay in the Samples tab."
      />
    </SectionCard>
  );
}
