"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { CheckResult, IInspection, INSPECTION_CHECKS, InspectionCheck } from "@/src/types/styleWorkspace";
import { patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { Plus } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import SectionCard from "../../shared/SectionCard";
import StatusPill from "../../shared/StatusPill";
import { dateTime } from "../../utils/workspaceUtils";
import InspectionForm from "./Form/InspectionForm";
import { InspectionFormType, inspectionSchema } from "./Schema";
import { stateFromChecks, toFormValues, toInspection } from "./utils/inspectionFormData";

const NEXT: Record<string, CheckResult> = { "": "Pass", Pass: "Marginal", Marginal: "Fail", Fail: "" };
const TONE: Record<string, string> = {
  Pass: "bg-emerald-500 text-white",
  Marginal: "bg-amber-400 text-secondary",
  Fail: "bg-rose-500 text-white",
  "": "bg-light text-secondary",
};

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary whitespace-nowrap";
const TD = "border-b border-light-dark/60 px-3 py-2 text-xs text-secondary align-top";

/** Sourcing → Inspections: final goods inspections with quality checkpoints (PDF p.31). */
export default function InspectionsPage({ articleId }: { articleId: string }) {
  const { inspections, pos } = useWorkspace(articleId);
  const [selectedId, setSelectedId] = useState(inspections[0]?.id);
  const [open, setOpen] = useState(false);
  const methods = useForm<InspectionFormType>({ resolver: yupResolver(inspectionSchema), defaultValues: toFormValues() });
  const selected = inspections.find((i) => i.id === selectedId) ?? inspections[0];

  const patch = (id: string, p: Partial<IInspection>) =>
    updateWorkspace(articleId, (ws) => ({ inspections: patchById(ws.inspections, id, p) }));

  const cycle = (check: InspectionCheck) => {
    if (!selected) return;
    const checks = { ...selected.checks, [check]: NEXT[selected.checks[check] ?? ""] };
    patch(selected.id, { checks, state: stateFromChecks(checks, INSPECTION_CHECKS.length) });
  };

  return (
    <div className="space-y-4">
      <SectionCard
        title="Inspections"
        actions={
          <button
            type="button"
            onClick={() => {
              methods.reset(toFormValues());
              setOpen(true);
            }}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90"
          >
            <Plus className="size-3.5" /> New Inspection
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[70rem] border-collapse">
            <thead className="bg-[#E3E8F2]">
              <tr>
                {["Inspection Date", "Inspected By", "Article-PO-Color", "Product Type", "Branch", "Supplier Name", "Colorway", "Sizes", "State", "Inspection Batches", "Passed Colorways (FGI)", "Wash Test Result", "Optical Test Result", "MSMT Test Result"].map((h) => (
                  <th key={h} className={TH}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {inspections.length === 0 && (
                <tr><td colSpan={14} className="p-10 text-center text-sm text-secondary-gary">No inspections yet.</td></tr>
              )}
              {inspections.map((i) => (
                <tr
                  key={i.id}
                  onClick={() => setSelectedId(i.id)}
                  className={cn("cursor-pointer", selected?.id === i.id ? "bg-sky-50" : "hover:bg-light/40")}
                >
                  <td className={TD}>{dateTime(i.date)}</td>
                  <td className={`${TD} text-primary`}>{i.inspectedBy}</td>
                  <td className={`${TD} text-primary`}>{i.articlePoColor}</td>
                  <td className={TD}>{i.productType}</td>
                  <td className={TD}>{i.branch}</td>
                  <td className={TD}>{i.supplier}</td>
                  <td className={TD}>{i.colorway}</td>
                  <td className={`${TD} max-w-40`}>{i.sizes}</td>
                  <td className={TD}><StatusPill value={i.state} /></td>
                  <td className={`${TD} text-primary`}>{i.batch}</td>
                  <td className={TD}>{i.state === "PASSED" ? i.colorway : ""}</td>
                  {(["washTest", "opticalTest", "msmtTest"] as const).map((k) => (
                    <td key={k} className={TD} onClick={(e) => e.stopPropagation()}>
                      <select
                        aria-label={k}
                        value={i[k]}
                        onChange={(e) => patch(i.id, { [k]: e.target.value })}
                        className="h-7 rounded border border-light-dark bg-white px-1 text-xs"
                      >
                        {["", "Passed", "Marginal", "Failed"].map((o) => (
                          <option key={o} value={o}>{o || "—"}</option>
                        ))}
                      </select>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {selected && (
        <SectionCard title={`Quality checkpoints · ${selected.articlePoColor}`} bodyClassName="space-y-4 p-4">
          <p className="text-xs text-secondary-gary">Click a checkpoint to cycle Pass → Marginal → Fail → not checked.</p>
          <div className="flex flex-wrap gap-2">
            {INSPECTION_CHECKS.map((c) => {
              const v = selected.checks[c] ?? "";
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => cycle(c)}
                  className={cn("rounded-md px-3 py-2 text-sm font-semibold shadow-sm transition-colors", TONE[v])}
                >
                  {c}
                  {v && <span className="ml-1 text-xs opacity-80">· {v}</span>}
                </button>
              );
            })}
          </div>
          <div className="mx-auto grid max-w-md gap-2">
            <button
              type="button"
              onClick={() => patch(selected.id, { readyToShip: !selected.readyToShip })}
              className={cn("rounded-md py-2.5 text-base font-semibold", selected.readyToShip ? "bg-emerald-500 text-white" : "bg-light text-secondary")}
            >
              Ready to Ship
            </button>
            <button
              type="button"
              onClick={() => {
                if (!selected.bulkAccepted && selected.state === "FAILED") {
                  toast.error("Failed inspection can't be bulk accepted");
                  return;
                }
                patch(selected.id, { bulkAccepted: !selected.bulkAccepted });
              }}
              className={cn("rounded-md py-2.5 text-base font-semibold", selected.bulkAccepted ? "bg-amber-300 text-secondary" : "bg-light text-secondary")}
            >
              Bulk Accepted
            </button>
          </div>
        </SectionCard>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-white sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>New Inspection</DialogTitle>
          </DialogHeader>
          <FormProvider {...methods}>
            <InspectionForm
              poOptions={pos.map((p) => p.po)}
              onCancel={() => setOpen(false)}
              onSubmit={(d) => {
                const created = toInspection(d, articleId);
                updateWorkspace(articleId, (ws) => ({ inspections: [created, ...ws.inspections] }));
                setSelectedId(created.id);
                setOpen(false);
                toast.success("Inspection created");
              }}
            />
          </FormProvider>
        </DialogContent>
      </Dialog>
    </div>
  );
}
