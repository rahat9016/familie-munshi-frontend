"use client";

import { useUrlParam } from "@/src/hooks/useUrlParam";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { ISpecSheet } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { CheckCircle2, ChevronDown, Copy, Pencil, Plus, X } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { OTHER_SPEC_SHEETS, seedSpecSheets } from "../../data/mockSpecificationData";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import PickerModal from "../../shared/PickerModal";
import SectionCard from "../../shared/SectionCard";
import StatusPill from "../../shared/StatusPill";
import { dateTime } from "../../utils/workspaceUtils";
import SpecSheetForm from "./Form/SpecSheetForm";
import { SpecSheetFormType, specSheetSchema } from "./Schema";
import SpecSheetDetail from "./SpecSheetDetail";
import { newSpecSheet } from "./utils/specUtils";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary whitespace-nowrap";
const TD = "border-b border-light-dark/60 px-3 py-2 text-xs text-secondary";
const DEFAULTS: SpecSheetFormType = { specType: "" as SpecSheetFormType["specType"], name: "", description: "" };

/** Specification → Spec: stitching charts and wash tests (PDF p.43). */
export default function SpecSheetsPage({ articleId }: { articleId: string }) {
  const { specSheets } = useWorkspace(articleId);
  const [openId, setOpenId] = useUrlParam("spec");
  const [modal, setModal] = useState(false);
  const [picker, setPicker] = useState(false);
  const methods = useForm<SpecSheetFormType>({ resolver: yupResolver(specSheetSchema), defaultValues: DEFAULTS });

  const patch = (id: string, p: Partial<ISpecSheet>) =>
    updateWorkspace(articleId, (ws) => ({ specSheets: patchById(ws.specSheets, id, { ...p, modifiedAt: nowIso() }) }));
  const add = (sheet: ISpecSheet) => updateWorkspace(articleId, (ws) => ({ specSheets: [...ws.specSheets, sheet] }));

  const open = specSheets.find((s) => s.id === openId);
  if (open) return <SpecSheetDetail sheet={open} onChange={(p) => patch(open.id, p)} onBack={() => setOpenId(undefined)} />;

  return (
    <SectionCard
      title="Spec Data Sheets"
      actions={
        <div className="flex">
          <button
            type="button"
            onClick={() => {
              methods.reset(DEFAULTS);
              setModal(true);
            }}
            className="inline-flex h-9 items-center gap-1 rounded-l-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90"
          >
            <Plus className="size-3.5" /> New Spec Data Sheet
          </button>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="More options" className="inline-flex h-9 items-center rounded-r-md border-l border-white/30 bg-primary px-1.5 text-white hover:bg-primary/90">
                <ChevronDown className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuItem onSelect={() => setPicker(true)}>New From Spec Data Sheet</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[56rem] border-collapse">
          <thead className="bg-[#E3E8F2]">
            <tr>{["Spec Data Sheet", "Spec Type", "Description", "State", "Inspection Relevant", "Modified", "Modified By", "Actions"].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {specSheets.length === 0 && <tr><td colSpan={8} className="p-10 text-center text-sm text-secondary-gary">No spec data sheets yet.</td></tr>}
            {specSheets.map((s) => (
              <tr key={s.id}>
                <td className={TD}><button type="button" onClick={() => setOpenId(s.id)} className="text-primary hover:underline">{s.name}</button></td>
                <td className={TD}>{s.specType}</td>
                <td className={TD}>{s.description}</td>
                <td className={TD}><StatusPill value={s.state} /></td>
                <td className={TD}><input type="checkbox" checked={s.inspectionRelevant} onChange={(e) => patch(s.id, { inspectionRelevant: e.target.checked })} aria-label="Inspection relevant" /></td>
                <td className={TD}>{dateTime(s.modifiedAt)}</td>
                <td className={`${TD} text-primary`}>{s.modifiedBy}</td>
                <td className={TD}>
                  <div className="flex gap-1">
                    <button type="button" title="Approve" onClick={() => patch(s.id, { state: "APPROVED" })} className="text-secondary-gary hover:text-emerald-600"><CheckCircle2 className="size-4" /></button>
                    <button type="button" title="Open" onClick={() => setOpenId(s.id)} className="text-secondary-gary hover:text-primary"><Pencil className="size-4" /></button>
                    <button type="button" title="Copy" onClick={() => add({ ...structuredClone(s), id: newLocalId("spec"), name: `${s.name} (copy)`, state: "DRAFT" })} className="text-secondary-gary hover:text-primary"><Copy className="size-4" /></button>
                    <button type="button" title="Delete" onClick={() => updateWorkspace(articleId, (ws) => ({ specSheets: ws.specSheets.filter((x) => x.id !== s.id) }))} className="text-rose-500"><X className="size-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={modal} onOpenChange={setModal}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New Spec Data Sheet</DialogTitle>
          </DialogHeader>
          <FormProvider {...methods}>
            <SpecSheetForm
              onCancel={() => setModal(false)}
              onSubmit={(d, mode) => {
                const sheet = newSpecSheet(d);
                add(sheet);
                toast.success(`"${sheet.name}" added`);
                methods.reset(DEFAULTS);
                if (mode !== "new") setModal(false);
                if (mode === "go") setOpenId(sheet.id);
              }}
            />
          </FormProvider>
        </DialogContent>
      </Dialog>

      {picker && (
        <PickerModal
          open
          single
          title="New from Spec Data Sheet"
          rows={OTHER_SPEC_SHEETS}
          rowKey={(r) => `${r.style}-${r.name}`}
          searchText={(r) => `${r.style} ${r.name} ${r.specType}`}
          description="Copy another style's stitching chart or wash test."
          columns={[
            { header: "Style", render: (r) => r.style },
            { header: "Spec Data Sheet", render: (r) => r.name },
            { header: "Spec Type", render: (r) => r.specType },
            { header: "State", render: (r) => <StatusPill value={r.state} /> },
            { header: "State Modified Date", render: (r) => dateTime(r.modifiedAt) },
            { header: "State Modified By", render: (r) => r.by },
          ]}
          onSave={([r]) => {
            const base = seedSpecSheets()[0];
            add({
              ...structuredClone(base),
              id: newLocalId("spec"),
              name: `${r.name} (from ${r.style})`,
              specType: r.specType,
              state: "DRAFT",
              sections: r.specType === "Stitching Item" ? structuredClone(base.sections) : [],
              modifiedAt: nowIso(),
            });
            toast.success(`Copied from style ${r.style}`);
            setPicker(false);
          }}
          onClose={() => setPicker(false)}
        />
      )}
    </SectionCard>
  );
}
