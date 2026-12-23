"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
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
import { ChevronDown, Plus } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { OTHER_SPEC_SHEETS, seedSpecSheets } from "../../data/mockSpecificationData";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import PdfButtons from "../../shared/PdfButtons";
import PickerModal from "../../shared/PickerModal";
import SectionCard from "../../shared/SectionCard";
import StatusPill from "../../shared/StatusPill";
import { buildGridPdf } from "../../utils/gridPdf";
import { dateTime } from "../../utils/workspaceUtils";
import { moveIds, withComment } from "../Bom/utils/bomUtils";
import SpecSheetForm from "./Form/SpecSheetForm";
import { SpecSheetFormType, specSheetSchema } from "./Schema";
import SpecSheetDetail from "./SpecSheetDetail";
import { GetSpecSheetColumns } from "./TableColumns/SpecSheetColumns";
import { newSpecSheet } from "./utils/specUtils";

const DEFAULTS: SpecSheetFormType = { specType: "" as SpecSheetFormType["specType"], name: "", description: "" };

/** Specification → Spec: stitching charts and wash tests (PDF p.43). */
export default function SpecSheetsPage({ articleId }: { articleId: string }) {
  const { specSheets } = useWorkspace(articleId);
  const [openId, setOpenId] = useUrlParam("spec");
  const [modal, setModal] = useState(false);
  const [picker, setPicker] = useState(false);
  const [commenting, setCommenting] = useState<{ id: string; key: string; header: string }>();
  // Rows left by the table filters — that's what PDF / Print export.
  const visibleRef = useRef<ISpecSheet[]>([]);
  const trackVisible = useCallback((rows: ISpecSheet[]) => {
    visibleRef.current = rows;
  }, []);
  const methods = useForm<SpecSheetFormType>({ resolver: yupResolver(specSheetSchema), defaultValues: DEFAULTS });

  const patch = (id: string, p: Partial<ISpecSheet>) =>
    updateWorkspace(articleId, (ws) => ({ specSheets: patchById(ws.specSheets, id, { ...p, modifiedAt: nowIso() }) }));
  const add = (sheet: ISpecSheet) => updateWorkspace(articleId, (ws) => ({ specSheets: [...ws.specSheets, sheet] }));

  const setComment = (sheet: ISpecSheet, key: string, comment: Parameters<typeof withComment>[2]) =>
    updateWorkspace(articleId, (ws) => ({
      specSheets: patchById(ws.specSheets, sheet.id, { cellComments: withComment(sheet.cellComments, key, comment) }),
    }));

  const allColumns = GetSpecSheetColumns({
    onOpen: (s) => setOpenId(s.id),
    onInspection: (s, inspectionRelevant) => patch(s.id, { inspectionRelevant }),
    onApprove: (s) => patch(s.id, { state: "APPROVED" }),
    onCopy: (s) => add({ ...structuredClone(s), id: newLocalId("spec"), name: `${s.name} (copy)`, state: "DRAFT" }),
    onDelete: (s) => updateWorkspace(articleId, (ws) => ({ specSheets: ws.specSheets.filter((x) => x.id !== s.id) })),
  });
  // "Actions" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("spec-sheets", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));
  const commented = specSheets.find((s) => s.id === commenting?.id);

  const open = specSheets.find((s) => s.id === openId);
  if (open) return <SpecSheetDetail articleId={articleId} sheet={open} onChange={(p) => patch(open.id, p)} onBack={() => setOpenId(undefined)} />;

  return (
    <SectionCard
      title="Spec Data Sheets"
      actions={
        <>
        <PdfButtons
          disabled={!specSheets.length}
          build={() => buildGridPdf(visibleRef.current, columns, "Spec Data Sheets", articleId)}
          fileName={`Spec Data Sheets - ${articleId}.pdf`}
        />
        <RearrangeMenu
          order={layout.order}
          labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
          onChange={layout.setOrder}
          onReset={layout.reset}
        />
        <div className="flex">
          <button
            type="button"
            onClick={() => {
              methods.reset(DEFAULTS);
              setModal(true);
            }}
            className="inline-flex h-11 items-center gap-1 rounded-l-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90"
          >
            <Plus className="size-3.5" /> New Spec Data Sheet
          </button>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="More options" className="inline-flex h-11 items-center rounded-r-md border-l border-white/30 bg-primary px-1.5 text-white hover:bg-primary/90">
                <ChevronDown className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuItem onSelect={() => setPicker(true)}>New From Spec Data Sheet</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        </>
      }
    >
      <CommentGrid
        columns={columns}
        rows={specSheets}
        emptyMessage="No spec data sheets yet."
        showCount
        onVisibleChange={trackVisible}
        onMove={(ids, targetId, after) =>
          updateWorkspace(articleId, (ws) => ({ specSheets: moveIds(ws.specSheets, ids, targetId, after) }))
        }
        onColumnMove={layout.move}
        onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
        onResetComment={(row, column) => setComment(row, column.key, null)}
      />

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(commented, commenting.key, commentText(c.html) || c.color ? c : null);
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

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
