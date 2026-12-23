"use client";

import { useCareLabelStore, useCareLanguages } from "@/src/components/admin/CareLabelInfo/hooks/useCareLabelStore";
import CareSymbol from "@/src/components/admin/CareLabelInfo/shared/CareSymbol";
import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { ICareLabel } from "@/src/types/careLabel";
import { ICellComment } from "@/src/types/common/cellComment";
import { IBomPlacement, IStyleBom } from "@/src/types/styleWorkspace";
import { MinusCircle, Plus } from "lucide-react";
import { useState } from "react";
import { languageName } from "../../../Properties/utils/careInstructions";
import PickerModal from "../../../shared/PickerModal";
import SectionCard from "../../../shared/SectionCard";
import { moveIds, withComment } from "../utils/bomUtils";
import { CareRow, GetCareLabelColumns } from "./CareLabelColumns";


const AddBtn = ({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) => (
  <button type="button" disabled={disabled} onClick={onClick} className="inline-flex h-11 items-center gap-1 rounded-md bg-sky-600 px-3 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-40">
    <Plus className="size-3.5" /> {label}
  </button>
);

/**
 * Care labels (shown on the property page + website in English/German),
 * composition and translations for this BOM (PDF p.37–38).
 */
export default function CareComposition({ bom, locked, onChange }: { bom: IStyleBom; locked: boolean; onChange: (p: Partial<IStyleBom>) => void }) {
  const { labels } = useCareLabelStore();
  // Same language list as Care Label Info (chips + ones added with "+").
  const careLanguages = useCareLanguages();
  const translationRows = [
    ...new Set([...careLanguages, ...bom.translations.map((l) => languageName(l, careLanguages))]),
  ];
  const [picker, setPicker] = useState<"care" | "composition" | "translation">();
  const selected = labels.filter((l) => bom.careLabelIds.includes(l.id));
  const [commenting, setCommenting] = useState<{ id: string; key: string; header: string }>();
  // Rows in the saved order (drag to change it).
  const rows: CareRow[] = bom.careLabelIds
    .map((id) => selected.find((l) => l.id === id))
    .filter((l): l is ICareLabel => !!l)
    .map((l) => ({ ...l, cellComments: bom.careComments?.[l.id] }));

  const setComment = (id: string, key: string, comment: ICellComment | null) =>
    onChange({ careComments: { ...bom.careComments, [id]: withComment(bom.careComments?.[id], key, comment) } });

  const allColumns = GetCareLabelColumns({
    locked,
    onRemove: (l) => onChange({ careLabelIds: bom.careLabelIds.filter((x) => x !== l.id) }),
  });
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("bom-care-labels", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));
  const commented = rows.find((r) => r.id === commenting?.id);

  return (
    <div className="space-y-4">
      <SectionCard
        title="Care Labels"
        actions={
          <div className="flex items-center gap-2">
            <RearrangeMenu
              order={layout.order}
              labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
              onChange={layout.setOrder}
              onReset={layout.reset}
            />
            <AddBtn label="Select Care Labels" disabled={locked} onClick={() => setPicker("care")} />
          </div>
        }
      >
        <CommentGrid
          columns={columns}
          rows={rows}
          groups={[
            { key: "Icon", label: "Icon" },
            { key: "Text", label: "Text" },
          ]}
          groupOf={(l) => l.purpose}
          onMove={locked ? undefined : (ids, targetId, after) => onChange({ careLabelIds: moveIds(rows, ids, targetId, after).map((l) => l.id) })}
          onColumnMove={layout.move}
          onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
          onResetComment={(row, column) => setComment(row.id, column.key, null)}
          readOnlyComments={locked}
        />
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
            {languageName(l, careLanguages)}
            {!locked && (
              <button type="button" aria-label={`Remove ${l}`} onClick={() => onChange({ translations: bom.translations.filter((x) => x !== l) })} className="text-secondary-gary hover:text-rose-500">
                <MinusCircle className="size-3.5" />
              </button>
            )}
          </span>
        ))}
      </SectionCard>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(commenting.id, commenting.key, commentText(c.html) || c.color ? c : null);
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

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
          // Picked languages show on the website's "Care Instructions", one paragraph each.
          rows={translationRows}
          rowKey={(l) => l}
          initialSelected={bom.translations.map((l) => languageName(l, careLanguages))}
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
