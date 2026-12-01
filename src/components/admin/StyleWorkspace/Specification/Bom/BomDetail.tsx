"use client";

import { useCareLabelStore } from "@/src/components/admin/CareLabelInfo/hooks/useCareLabelStore";
import CareSymbol from "@/src/components/admin/CareLabelInfo/shared/CareSymbol";
import { Button } from "@/src/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { cn } from "@/src/lib/utils";
import { BOM_SECTION_INFO, BOM_SECTIONS, BomSection, IStyleBom } from "@/src/types/styleWorkspace";
import { ArrowLeft, ChevronDown, Lock, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import PickerModal from "../../shared/PickerModal";
import SectionCard from "../../shared/SectionCard";
import { StateBanner } from "../../shared/StatusPill";
import CareComposition from "./CareComposition/CareComposition";
import TdsTable from "./Tds/TdsTable";
import { STATE_BANNER } from "./utils/bomUtils";

/** One style BOM: TDS + Care & Composition, with Freeze/Approve/Re-Open (PDF p.35–38). */
export default function BomDetail({
  articleId,
  bom,
  onChange,
  onBack,
}: {
  articleId: string;
  bom: IStyleBom;
  onChange: (p: Partial<IStyleBom>) => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<"TDS" | "Care & Composition">("TDS");
  const [pickSections, setPickSections] = useState(false);
  const { labels } = useCareLabelStore();
  const locked = bom.state === "FREEZED";
  const care = labels.filter((l) => bom.careLabelIds.includes(l.id));

  const setState = (state: IStyleBom["state"], msg: string) => {
    onChange({ state, ...(state === "DRAFT" ? { revision: bom.revision + 1 } : {}) });
    toast.success(msg);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back to BOMs" className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary">
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex gap-4 border-b border-light-dark">
          {(["TDS", "Care & Composition"] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={cn("-mb-px border-b-2 px-2 py-2 text-sm font-semibold", tab === t ? "border-sky-600 text-sky-700" : "border-transparent text-secondary-gary")}>
              {t}
            </button>
          ))}
        </div>
        <div className="mx-auto">
          <StateBanner value={STATE_BANNER[bom.state]} />
        </div>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" className="h-9 gap-1">
              Action <ChevronDown className="size-4 text-primary" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-white">
            <DropdownMenuItem disabled={bom.state === "FREEZED"} onSelect={() => setState("FREEZED", "BOM freezed")}>Freeze</DropdownMenuItem>
            <DropdownMenuItem disabled={bom.state === "APPROVED"} onSelect={() => setState("APPROVED", "BOM approved")}>Approve</DropdownMenuItem>
            <DropdownMenuItem disabled={bom.state === "DRAFT"} onSelect={() => setState("DRAFT", "BOM re-opened as draft")}>Re-Open</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-3 items-center rounded-md bg-light px-4 py-2 text-sm font-semibold text-secondary">
        <span>{articleId}</span>
        <span className="text-center">{bom.name}</span>
        <span className="text-right">{bom.state === "DRAFT" ? "Draft" : bom.state === "APPROVED" ? "Approved" : "Freezed"}-{bom.phase} · Rev {bom.revision}</span>
      </div>

      {locked && (
        <p className="flex items-center gap-2 rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <Lock className="size-3.5" /> This BOM is freezed. Re-Open it to make changes.
        </p>
      )}

      {tab === "TDS" ? (
        <>
          <SectionCard
            title="Placements"
            actions={
              <button type="button" disabled={locked} onClick={() => setPickSections(true)} className="inline-flex h-8 items-center gap-1 rounded-md bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-40">
                <Plus className="size-3.5" /> Create <ChevronDown className="size-3" />
              </button>
            }
          >
            <TdsTable bom={bom} locked={locked} onChange={onChange} />
          </SectionCard>
          <SectionCard title="Composition" bodyClassName="flex flex-wrap gap-6 p-4 text-xs">
            {bom.compositions.length === 0 && <p className="text-secondary-gary">Select compositions on the Care &amp; Composition tab.</p>}
            {bom.compositions.map((c) => (
              <div key={c.placementId}>
                <p className="font-semibold text-secondary">{c.keyMaterial || "—"}</p>
                <p className="text-secondary-gary">{c.compositionText}</p>
              </div>
            ))}
          </SectionCard>
          <SectionCard title="Care Labels" bodyClassName="flex flex-wrap items-center gap-4 p-4">
            {care.filter((l) => l.purpose === "Icon").map((l) => (
              <span key={l.id} title={l.name}><CareSymbol careType={l.careType} symbol={l.symbol} className="size-12 text-secondary" /></span>
            ))}
            <div className="flex flex-wrap gap-4 text-xs">
              {care.filter((l) => l.purpose === "Text").map((l) => (
                <div key={l.id}>
                  <p className="font-semibold text-primary underline">{l.english}</p>
                  <p className="text-secondary-gary">{l.german}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </>
      ) : (
        <CareComposition bom={bom} locked={locked} onChange={onChange} />
      )}

      {pickSections && (
        <PickerModal<BomSection>
          open
          title="Select BOM Section"
          rows={[...BOM_SECTIONS]}
          rowKey={(s) => s}
          initialSelected={bom.sections}
          columns={[
            { header: "BOM Section", render: (s) => s },
            { header: "Active", render: () => <input type="checkbox" checked readOnly aria-label="Active" /> },
            { header: "Placement Type", render: () => "Material" },
            { header: "Applicable Placement Types", render: (s) => BOM_SECTION_INFO[s] },
          ]}
          onSave={(rows) => {
            // Keep the standard section order.
            const sections = BOM_SECTIONS.filter((s) => rows.includes(s));
            onChange({ sections, placements: bom.placements.filter((p) => sections.includes(p.section)) });
            setPickSections(false);
          }}
          onClose={() => setPickSections(false)}
        />
      )}
    </div>
  );
}
