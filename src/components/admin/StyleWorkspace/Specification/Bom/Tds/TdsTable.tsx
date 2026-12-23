"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import { useMaterials } from "@/src/components/admin/Materials/hooks/useMaterials";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { IBomPlacement, IStyleBom, KEY_MATERIAL_TITLES } from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";
import { ChevronDown, Plus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import SectionCard from "../../../shared/SectionCard";
import { emptyPlacement, fromMaterial, moveIds, withComment } from "../utils/bomUtils";
import { COLORS_KEY, GetTdsColumns, tdsActionsColumn } from "./TdsColumns";

/** First columns kept in view while scrolling right. */
const FROZEN = 3;

/**
 * TDS placements: sections, colorway colors, comments, drag rows/columns,
 * Re-arrange (review 10.12.26).
 */
export default function TdsTable({
  articleId,
  bom,
  locked,
  backHref,
  onChange,
  onCreate,
}: {
  articleId: string;
  bom: IStyleBom;
  locked: boolean;
  backHref: string;
  onChange: (p: Partial<IStyleBom>) => void;
  /** Opens "Select BOM Section". */
  onCreate: () => void;
}) {
  const { materials } = useMaterials();
  const colorwayItems = useAppSelector((s) => s.colorway.items);
  const [commenting, setCommenting] = useState<{ id: string; key: string; header: string }>();

  // "Pick from Colorways": the style's colorways.
  const colorOptions = useMemo(
    () =>
      Object.values(colorwayItems)
        .filter((c) => c.articleIds.includes(articleId))
        .map((c) => {
          const value = [c.colorway, c.pantone].filter(Boolean).join(" ");
          return { value, label: `${c.colorway} · ${c.name}${c.pantone ? ` · ${c.pantone}` : ""}` };
        }),
    [colorwayItems, articleId]
  );

  const setRows = (placements: IBomPlacement[]) => onChange({ placements });
  const patchRow = (row: IBomPlacement, p: Partial<IBomPlacement>) =>
    setRows(bom.placements.map((x) => (x.id === row.id ? { ...x, ...p } : x)));

  const materialOf = (code: string) =>
    code ? materials.find((m) => m.code.toLowerCase() === code.trim().toLowerCase()) : undefined;

  const groupsByKey = GetTdsColumns({
    colorways: bom.colorways,
    colorOptions,
    locked,
    materialOf,
    backHref,
    onPatch: patchRow,
    onMaterialCode: (row, code) => {
      const filled = code && code !== row.materialCode ? fromMaterial(code, materials) : null;
      if (filled) toast.success(`Filled from material ${filled.materialCode}`);
      patchRow(row, filled ?? { materialCode: code });
    },
  });
  const actions = tdsActionsColumn({
    locked,
    onCopy: (row) => setRows([...bom.placements, { ...row, id: newLocalId("pl"), cellComments: undefined }]),
    onDelete: (row) => setRows(bom.placements.filter((p) => p.id !== row.id)),
  });

  const layout = useColumnOrder("bom-tds", Object.keys(groupsByKey));
  const columns = [...layout.order.flatMap((k) => groupsByKey[k]?.columns ?? []), actions];
  // A header of a colorway column moves the whole colorway block.
  const blockOf = (key: string) => (key.startsWith("color:") ? COLORS_KEY : key);

  const move = (ids: string[], targetId: string, after: boolean) => {
    const target = bom.placements.find((p) => p.id === targetId);
    if (!target) return;
    // Dropped into another section → the rows join it.
    const moved = bom.placements.map((p) => (ids.includes(p.id) ? { ...p, section: target.section } : p));
    setRows(moveIds(moved, ids, targetId, after));
  };

  const commented = bom.placements.find((p) => p.id === commenting?.id);

  return (
    <SectionCard
      title="Placements"
      actions={
        <div className="flex items-center gap-2">
          <RearrangeMenu
            order={layout.order}
            labels={Object.fromEntries(Object.entries(groupsByKey).map(([k, v]) => [k, v.label]))}
            onChange={layout.setOrder}
            onReset={layout.reset}
          />
          <button
            type="button"
            disabled={locked}
            onClick={onCreate}
            className="inline-flex h-11 items-center gap-1 rounded-md bg-sky-600 px-3 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-40"
          >
            <Plus className="size-4" /> Create <ChevronDown className="size-3.5" />
          </button>
        </div>
      }
    >
      <datalist id="key-material-titles">
        {KEY_MATERIAL_TITLES.map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
      <datalist id="material-codes">
        {materials.map((m) => (
          <option key={m.id} value={m.code}>
            {m.material}
          </option>
        ))}
      </datalist>
      <CommentGrid
        columns={columns}
        rows={bom.placements}
        frozen={FROZEN}
        emptyMessage="No BOM sections. Use “+ Create” to add sections."
        groups={bom.sections.map((section) => ({
          key: section,
          label: section,
          actions: !locked && (
            <button
              type="button"
              title="Remove section"
              aria-label={`Remove section ${section}`}
              onClick={() =>
                onChange({
                  sections: bom.sections.filter((s) => s !== section),
                  placements: bom.placements.filter((p) => p.section !== section),
                })
              }
              className="text-rose-500 hover:text-rose-700"
            >
              <X className="size-3.5" />
            </button>
          ),
          footer: !locked && (
            <button
              type="button"
              onClick={() => setRows([...bom.placements, emptyPlacement(section)])}
              className="inline-flex items-center gap-1 rounded border border-light-dark px-2 py-0.5 text-xs text-secondary hover:border-primary hover:text-primary"
            >
              <Plus className="size-3" /> row
            </button>
          ),
        }))}
        groupOf={(r) => r.section}
        onMove={locked ? undefined : move}
        readOnlyComments={locked}
        onColumnMove={(key, target, after) => {
          const [a, b] = [blockOf(key), blockOf(target)];
          if (a !== b) layout.move(a, b, after);
        }}
        onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
        onResetComment={(row, column) => patchRow(row, { cellComments: withComment(row.cellComments, column.key, null) })}
      />

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.section} · ${commented.materialCode || commented.keyMaterial || "row"}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            patchRow(commented, {
              cellComments: withComment(commented.cellComments, commenting.key, commentText(c.html) || c.color ? c : null),
            });
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}
    </SectionCard>
  );
}
