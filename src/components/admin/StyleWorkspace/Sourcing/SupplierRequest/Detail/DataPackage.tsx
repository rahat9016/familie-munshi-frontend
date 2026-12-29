"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { Checkbox } from "@/src/components/ui/checkbox";
import { useUrlTab } from "@/src/hooks/useUrlParam";
import { cn } from "@/src/lib/utils";
import { ICellComment } from "@/src/types/common/cellComment";
import { ArrowLeft, Plus, RotateCcw } from "lucide-react";
import { useState } from "react";
import PickerModal from "../../../shared/PickerModal";
import SectionCard, { InfoGrid } from "../../../shared/SectionCard";
import StatusPill from "../../../shared/StatusPill";
import { dateTime } from "../../../utils/workspaceUtils";
import { DataPackageProps, GridCommentTarget } from "../types";
import { DISCLAIMER, disclaimerOf, mergeSheetPick, sheetsOf } from "../utils/supplierRequestFormData";
import { GetDataSheetColumns } from "./TableColumns/DataSheetColumns";

const PACKAGE_TABS = ["Data Package", "Cover Sheet"] as const;

/** Data Package (data sheets to print) + Cover Sheet (message, disclaimer). */
export default function DataPackage({ articleId, sr, dataSheets, onChange, onBack }: DataPackageProps) {
  const [tab, setTab] = useUrlTab("packageTab", PACKAGE_TABS);
  const [picking, setPicking] = useState(false);
  const [commenting, setCommenting] = useState<GridCommentTarget>();
  const selected = sheetsOf(sr, dataSheets).map((d) => ({ ...d, cellComments: sr.sheetComments?.[d.id] }));
  const packageName = `${sr.dataPackageTemplate} - ${articleId}: ${sr.supplier}`;

  const allColumns = GetDataSheetColumns({
    articleId,
    onRemove: (d) => onChange({ dataSheetIds: sr.dataSheetIds.filter((x) => x !== d.id) }),
  });
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("sr-data-sheets", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((key) => allColumns.filter((c) => c.key === key));

  const move = (ids: string[], targetId: string, after: boolean) => {
    const rest = sr.dataSheetIds.filter((id) => !ids.includes(id));
    const at = rest.indexOf(targetId) + (after ? 1 : 0);
    onChange({ dataSheetIds: [...rest.slice(0, at), ...sr.dataSheetIds.filter((id) => ids.includes(id)), ...rest.slice(at)] });
  };

  const setComment = (id: string, key: string, comment: ICellComment | null) => {
    const row = { ...sr.sheetComments?.[id] };
    if (comment) row[key] = comment;
    else delete row[key];
    onChange({ sheetComments: { ...sr.sheetComments, [id]: row } });
  };
  const commented = selected.find((d) => d.id === commenting?.id);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back to setup" className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary">
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex gap-4 border-b border-light-dark">
          {PACKAGE_TABS.map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={cn("-mb-px border-b-2 px-2 py-2 text-sm font-semibold", tab === t ? "border-sky-600 text-sky-700" : "border-transparent text-secondary-gary")}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === "Data Package" ? (
        <>
          <SectionCard title="Properties" bodyClassName="p-4">
            <InfoGrid
              cols={2}
              rows={[
                { label: "Data Package", value: packageName },
                {
                  label: "Include Cover Sheet",
                  value: <Checkbox checked={sr.includeCoverSheet} onCheckedChange={(c) => onChange({ includeCoverSheet: c === true })} aria-label="Include cover sheet" />,
                },
                { label: "Template", value: sr.dataPackageTemplate },
                { label: "Cover Sheet View", value: "Default HQ - WS coversheet" },
              ]}
            />
          </SectionCard>
          <SectionCard
            title="Data Sheets"
            actions={
              <div className="flex items-center gap-2">
                <RearrangeMenu
                  order={layout.order}
                  labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
                  onChange={layout.setOrder}
                  onReset={layout.reset}
                  className="h-8 gap-2 px-2 text-xs"
                />
                <button type="button" onClick={() => setPicking(true)} className="inline-flex h-8 items-center gap-1 rounded-md bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700">
                  <Plus className="size-3.5" /> Select Data Sheets
                </button>
              </div>
            }
          >
            <CommentGrid
              columns={columns}
              rows={selected}
              emptyMessage="No data sheets — the PDF will only contain the cover sheet and samples."
              onMove={move}
              onColumnMove={layout.move}
              onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
              onResetComment={(row, column) => setComment(row.id, column.key, null)}
            />
          </SectionCard>
        </>
      ) : (
        <SectionCard bodyClassName="space-y-4 p-5">
          <div className="grid gap-2 rounded-md bg-light p-3 text-sm md:grid-cols-2">
            <b className="text-secondary">{articleId}</b>
            <b className="text-secondary">{packageName}</b>
            <span className="text-secondary-gary">Data Package: {packageName}</span>
            <span className="text-secondary-gary">Description: {sr.name}</span>
          </div>
          <div>
            <h3 className="mb-1 text-base font-semibold text-secondary">Message</h3>
            <textarea
              value={sr.coverMessage}
              onChange={(e) => onChange({ coverMessage: e.target.value })}
              placeholder="Message"
              maxLength={1000}
              className="h-28 w-full rounded-md border border-light-dark bg-light p-3 text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-secondary">Disclaimer Text</h3>
              {sr.disclaimer !== undefined && sr.disclaimer !== DISCLAIMER.join("\n") && (
                <button
                  type="button"
                  onClick={() => onChange({ disclaimer: undefined })}
                  className="inline-flex items-center gap-1 text-xs text-secondary-gary hover:text-primary"
                >
                  <RotateCcw className="size-3" /> Default text
                </button>
              )}
            </div>
            <textarea
              value={disclaimerOf(sr)}
              onChange={(e) => onChange({ disclaimer: e.target.value })}
              aria-label="Disclaimer text"
              maxLength={3000}
              rows={5}
              className="w-full resize-y rounded-md border border-light-dark bg-light p-3 text-sm italic text-secondary outline-none focus:border-primary"
            />
          </div>
        </SectionCard>
      )}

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

      {picking && (
        <PickerModal
          open
          title="Select Data Sheets"
          rows={dataSheets}
          rowKey={(d) => d.id}
          initialSelected={sr.dataSheetIds}
          searchText={(d) => `${d.name} ${d.type} ${d.description}`}
          columns={[
            { header: "Data Sheet", render: (d) => d.name },
            { header: "Description", render: (d) => d.description },
            { header: "Type", render: (d) => d.type },
            { header: "Phase", render: (d) => d.phase },
            { header: "State", render: (d) => <StatusPill value={d.state} /> },
            { header: "State Modified Date", render: (d) => dateTime(d.modifiedAt) },
            { header: "State Modified By", render: (d) => d.modifiedBy },
          ]}
          onSave={(rows) => {
            onChange({ dataSheetIds: mergeSheetPick(sr, rows) });
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}
