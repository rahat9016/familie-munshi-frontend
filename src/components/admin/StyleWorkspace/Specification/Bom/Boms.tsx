"use client";

import { useCareLabelStore } from "@/src/components/admin/CareLabelInfo/hooks/useCareLabelStore";
import CareSymbol from "@/src/components/admin/CareLabelInfo/shared/CareSymbol";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { IStyleBom } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { ChevronDown, Copy, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import Thumb from "../../../SizeChart/shared/Thumb";
import { BOM_TEMPLATES, OTHER_STYLE_BOMS } from "../../data/mockSpecificationData";
import { ACTIVE_COLORWAYS, ARTICLE_IMAGES } from "../../data/mockWorkspaceData";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import PickerModal from "../../shared/PickerModal";
import SectionCard from "../../shared/SectionCard";
import StatusPill from "../../shared/StatusPill";
import BomDetail from "./BomDetail";
import { newBom } from "./utils/bomUtils";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary whitespace-nowrap";
const TD = "border-b border-light-dark/60 px-3 py-2 text-xs text-secondary align-top";

/** Specification → BOM list (PDF p.34). */
export default function BomsPage({ articleId }: { articleId: string }) {
  const { boms } = useWorkspace(articleId);
  const { labels } = useCareLabelStore();
  const [openId, setOpenId] = useState<string>();
  const [picker, setPicker] = useState<"style" | "template">();

  const patch = (id: string, p: Partial<IStyleBom>) =>
    updateWorkspace(articleId, (ws) => ({ boms: patchById(ws.boms, id, { ...p, modifiedAt: nowIso() }) }));
  const add = (bom: IStyleBom) => {
    updateWorkspace(articleId, (ws) => ({ boms: [...ws.boms, bom] }));
    setOpenId(bom.id);
  };

  const open = boms.find((b) => b.id === openId);
  if (open) return <BomDetail articleId={articleId} bom={open} onChange={(p) => patch(open.id, p)} onBack={() => setOpenId(undefined)} />;

  const colorways = ACTIVE_COLORWAYS.slice(0, 2);

  return (
    <SectionCard
      title="Style BOMs"
      actions={
        <div className="flex">
          <button
            type="button"
            onClick={() => add(newBom(`${articleId} - BOM ${boms.length + 1}`, colorways))}
            className="inline-flex h-9 items-center gap-1 rounded-l-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90"
          >
            <Plus className="size-3.5" /> New Style BOM
          </button>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="More BOM options" className="inline-flex h-9 items-center rounded-r-md border-l border-white/30 bg-primary px-1.5 text-white hover:bg-primary/90">
                <ChevronDown className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuItem onSelect={() => setPicker("style")}>New from Style BOM</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setPicker("template")}>New From Template</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[72rem] border-collapse">
          <thead className="bg-[#E3E8F2]">
            <tr>{["Style BOM", "Subtype", "Image", "Description", "Colorways", "Current Revision", "Composition", "Care Labels Images", "Care Labels Checked", "Inspection Relevant", "BOM Interface Trigger", "Phase", "State", "Actions"].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {boms.length === 0 && <tr><td colSpan={14} className="p-10 text-center text-sm text-secondary-gary">No BOMs yet.</td></tr>}
            {boms.map((b) => {
              const icons = labels.filter((l) => b.careLabelIds.includes(l.id) && l.purpose === "Icon");
              return (
                <tr key={b.id}>
                  <td className={TD}><button type="button" onClick={() => setOpenId(b.id)} className="text-left text-primary hover:underline">{b.name}</button></td>
                  <td className={TD}>{b.subtype}</td>
                  <td className={TD}><Thumb src={ARTICLE_IMAGES[0].src} alt="Style" className="size-10" /></td>
                  <td className={TD}>{b.description}</td>
                  <td className={`${TD} text-primary`}>{b.colorways.join(", ")}</td>
                  <td className={TD}>{b.revision}</td>
                  <td className={TD}>{[...new Set(b.placements.map((p) => p.keyMaterial).filter(Boolean))].join(", ")}</td>
                  <td className={TD}>
                    <div className="flex gap-1">{icons.map((l) => <CareSymbol key={l.id} careType={l.careType} symbol={l.symbol} className="size-7" />)}</div>
                  </td>
                  {(["careChecked", "inspectionRelevant", "interfaceTrigger"] as const).map((k) => (
                    <td key={k} className={`${TD} text-center`}>
                      <input type="checkbox" checked={b[k]} onChange={(e) => patch(b.id, { [k]: e.target.checked })} aria-label={k} />
                    </td>
                  ))}
                  <td className={TD}>{b.phase}</td>
                  <td className={TD}><StatusPill value={b.state} /></td>
                  <td className={TD}>
                    <div className="flex gap-1">
                      <button type="button" title="Copy" onClick={() => updateWorkspace(articleId, (ws) => ({ boms: [...ws.boms, { ...newBom(`${b.name} (copy)`, b.colorways, b), compositions: b.compositions }] }))} className="text-secondary-gary hover:text-primary"><Copy className="size-4" /></button>
                      <button type="button" title="Delete" onClick={() => updateWorkspace(articleId, (ws) => ({ boms: ws.boms.filter((x) => x.id !== b.id) }))} className="text-rose-500"><X className="size-4" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {picker === "style" && (
        <PickerModal
          open
          single
          title="New from Style BOM"
          rows={OTHER_STYLE_BOMS}
          rowKey={(r) => r.style}
          searchText={(r) => `${r.style} ${r.category} ${r.division}`}
          description="Search the article number, tick it and Save — its BOM is copied to this style."
          columns={[
            { header: "Style", render: (r) => r.style },
            { header: "Category", render: (r) => r.category },
            { header: "Season", render: (r) => r.season },
            { header: "Delivery Month", render: (r) => r.month },
            { header: "Division", render: (r) => r.division },
            { header: "Designated Supplier", render: (r) => r.supplier },
            { header: "Promote Status", render: (r) => r.status },
            { header: "State", render: (r) => <StatusPill value={r.state} /> },
          ]}
          onSave={([r]) => {
            const template = boms[0];
            add({ ...newBom(`${r.style} - Imported BOM`, colorways, template), id: newLocalId("bom") });
            toast.success(`BOM copied from style ${r.style}`);
            setPicker(undefined);
          }}
          onClose={() => setPicker(undefined)}
        />
      )}
      {picker === "template" && (
        <PickerModal
          open
          single
          wide={false}
          title="New from Template"
          rows={BOM_TEMPLATES}
          rowKey={(r) => r.name}
          searchText={(r) => `${r.name} ${r.description}`}
          columns={[
            { header: "Style BOM", render: (r) => r.name },
            { header: "Description", render: (r) => r.description },
          ]}
          onSave={([r]) => {
            add({ ...newBom(r.name, colorways), sections: ["Fabric", "Trim", "Labelling", "Packing"] });
            toast.success(`BOM created from template "${r.name}"`);
            setPicker(undefined);
          }}
          onClose={() => setPicker(undefined)}
        />
      )}
    </SectionCard>
  );
}
