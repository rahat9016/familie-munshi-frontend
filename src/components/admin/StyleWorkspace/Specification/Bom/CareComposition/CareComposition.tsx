"use client";

import { useCareLabelStore } from "@/src/components/admin/CareLabelInfo/hooks/useCareLabelStore";
import CareSymbol from "@/src/components/admin/CareLabelInfo/shared/CareSymbol";
import { ICareLabel } from "@/src/types/careLabel";
import { IBomPlacement, IStyleBom, TRANSLATION_LANGUAGES } from "@/src/types/styleWorkspace";
import { MinusCircle, Plus } from "lucide-react";
import { useState } from "react";
import PickerModal from "../../../shared/PickerModal";
import SectionCard from "../../../shared/SectionCard";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary";
const TD = "border-b border-light-dark/60 px-3 py-2 text-xs text-secondary";

const AddBtn = ({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) => (
  <button type="button" disabled={disabled} onClick={onClick} className="inline-flex h-8 items-center gap-1 rounded-md bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-40">
    <Plus className="size-3.5" /> {label}
  </button>
);

/**
 * Care labels (shown on the property page + website in English/German),
 * composition and translations for this BOM (PDF p.37–38).
 */
export default function CareComposition({ bom, locked, onChange }: { bom: IStyleBom; locked: boolean; onChange: (p: Partial<IStyleBom>) => void }) {
  const { labels } = useCareLabelStore();
  const [picker, setPicker] = useState<"care" | "composition" | "translation">();
  const selected = labels.filter((l) => bom.careLabelIds.includes(l.id));
  const groups: { title: string; rows: ICareLabel[] }[] = [
    { title: "Icon", rows: selected.filter((l) => l.purpose === "Icon") },
    { title: "Text", rows: selected.filter((l) => l.purpose === "Text") },
  ];

  return (
    <div className="space-y-4">
      <SectionCard title="Care Labels" actions={<AddBtn label="Select Care Labels" disabled={locked} onClick={() => setPicker("care")} />}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[56rem] border-collapse">
            <thead className="bg-[#E3E8F2]">
              <tr>{["Image", "Care Type", "Care Label", "Type", "Purpose", "Code", "Active", "German", "English", ""].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {groups.map((g) => [
                <tr key={g.title} className="bg-light/70"><td colSpan={10} className="px-3 py-1.5 text-xs font-semibold">{g.title} ({g.rows.length})</td></tr>,
                ...g.rows.map((l) => (
                  <tr key={l.id}>
                    <td className={TD}>{l.purpose === "Icon" ? <CareSymbol careType={l.careType} symbol={l.symbol} className="size-8" /> : null}</td>
                    <td className={TD}>{l.careType}</td>
                    <td className={`${TD} text-primary`}>{l.name}</td>
                    <td className={TD}>Care Label</td>
                    <td className={TD}>{l.purpose}</td>
                    <td className={TD}>{l.code}</td>
                    <td className={TD}><input type="checkbox" checked={l.active} readOnly aria-label="Active" /></td>
                    <td className={TD}>{l.german}</td>
                    <td className={TD}>{l.english}</td>
                    <td className={TD}>
                      {!locked && (
                        <button type="button" aria-label={`Remove ${l.name}`} onClick={() => onChange({ careLabelIds: bom.careLabelIds.filter((x) => x !== l.id) })} className="text-secondary-gary hover:text-rose-500">
                          <MinusCircle className="size-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                )),
              ])}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Composition" actions={<AddBtn label="Select Composition" disabled={locked} onClick={() => setPicker("composition")} />} bodyClassName="flex flex-wrap gap-3 p-4">
        {bom.compositions.length === 0 && <p className="text-sm text-secondary-gary">No composition selected.</p>}
        {bom.compositions.map((c) => (
          <div key={c.placementId} className="flex items-start gap-3 rounded-md border border-light-dark px-3 py-2 text-xs">
            <div>
              <p className="font-semibold text-secondary">{c.keyMaterial || "—"}</p>
              <p className="text-secondary-gary">{c.compositionText}</p>
              <p className="text-primary">{c.color}</p>
            </div>
            {!locked && (
              <button type="button" aria-label="Remove composition" onClick={() => onChange({ compositions: bom.compositions.filter((x) => x.placementId !== c.placementId) })} className="text-secondary-gary hover:text-rose-500">
                <MinusCircle className="size-4" />
              </button>
            )}
          </div>
        ))}
      </SectionCard>

      <SectionCard title="Translations" actions={<AddBtn label="Select Translations" disabled={locked} onClick={() => setPicker("translation")} />} bodyClassName="flex flex-wrap gap-2 p-4">
        {bom.translations.length === 0 && <p className="text-sm text-secondary-gary">No languages selected.</p>}
        {bom.translations.map((l) => (
          <span key={l} className="inline-flex items-center gap-1 rounded-full bg-light px-3 py-1 text-xs font-semibold text-secondary">
            {l}
            {!locked && (
              <button type="button" aria-label={`Remove ${l}`} onClick={() => onChange({ translations: bom.translations.filter((x) => x !== l) })} className="text-secondary-gary hover:text-rose-500">
                <MinusCircle className="size-3.5" />
              </button>
            )}
          </span>
        ))}
      </SectionCard>

      {picker === "care" && (
        <PickerModal
          open
          title="Select Care Labels"
          rows={[...labels].filter((l) => l.active).sort((a, b) => a.careType.localeCompare(b.careType))}
          rowKey={(l) => l.id}
          groupBy={(l) => l.careType}
          initialSelected={bom.careLabelIds}
          searchText={(l) => `${l.name} ${l.careType} ${l.code}`}
          columns={[
            { header: "Care Label", render: (l) => l.name },
            { header: "Image", render: (l) => (l.purpose === "Icon" ? <CareSymbol careType={l.careType} symbol={l.symbol} className="size-9" /> : null) },
            { header: "Care Type", render: (l) => l.careType },
            { header: "Type", render: () => "Care Label" },
            { header: "Purpose", render: (l) => l.purpose },
            { header: "Code", render: (l) => l.code },
          ]}
          onSave={(rows) => {
            onChange({ careLabelIds: rows.map((r) => r.id) });
            setPicker(undefined);
          }}
          onClose={() => setPicker(undefined)}
        />
      )}
      {picker === "composition" && (
        <PickerModal<IBomPlacement>
          open
          title="Select Composition"
          rows={bom.placements}
          rowKey={(p) => p.id}
          groupBy={(p) => p.section}
          initialSelected={bom.compositions.map((c) => c.placementId)}
          columns={[
            { header: "Material Class", render: (p) => p.materialClass },
            { header: "Product", render: (p) => <span className="text-primary">{p.materialCode}</span> },
            { header: "Key Material Title", render: (p) => p.keyMaterial },
            { header: "Supplier Ref Code", render: (p) => p.supplierRefCode },
            { header: "Material Description", render: (p) => p.description },
            { header: "Weight", render: (p) => `${p.weight} ${p.weightUnit}` },
            { header: "Composition Text", render: (p) => p.compositionText },
          ]}
          onSave={(rows) => {
            onChange({
              compositions: rows.map((p) => ({
                placementId: p.id,
                keyMaterial: p.keyMaterial,
                compositionText: p.compositionText,
                color: Object.values(p.colors)[0] ?? "",
              })),
            });
            setPicker(undefined);
          }}
          onClose={() => setPicker(undefined)}
        />
      )}
      {picker === "translation" && (
        <PickerModal
          open
          wide={false}
          title="Select Translations"
          rows={[...TRANSLATION_LANGUAGES]}
          rowKey={(l) => l}
          initialSelected={bom.translations}
          searchText={(l) => l}
          columns={[{ header: "Language", render: (l) => l }]}
          onSave={(rows) => {
            onChange({ translations: rows });
            setPicker(undefined);
          }}
          onClose={() => setPicker(undefined)}
        />
      )}
    </div>
  );
}
