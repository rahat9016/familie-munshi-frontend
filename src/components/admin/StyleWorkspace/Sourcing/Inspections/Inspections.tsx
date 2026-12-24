"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { ICellComment } from "@/src/types/common/cellComment";
import { IInspection, InspectionCheck } from "@/src/types/styleWorkspace";
import { yupResolver } from "@hookform/resolvers/yup";
import { FileText, Plus, Printer, Search, X } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "react-toastify";
import { ACTIVE_COLORWAYS } from "../../data/mockWorkspaceData";
import { useAllStyles } from "../../hooks/useAllStyles";
import { getWorkspace, updateWorkspace, useWorkspacesOf } from "../../hooks/useWorkspaceStore";
import InspectionFormModal from "./InspectionFormModal";
import QualityCheckpoints from "./QualityCheckpoints";
import { InspectionFormType, inspectionSchema } from "./Schema";
import { GetInspectionColumns } from "./TableColumns/InspectionColumns";
import { InspectionCommentTarget, InspectionFormState, InspectionRow } from "./types";
import { stateFromChecks, toFormValues, toInspection, toInspectionPatch } from "./utils/inspectionFormData";
import { buildInspectionPdf } from "./utils/inspectionPdf";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import { SUPPLIER_OPTIONS } from "../../Samples/utils/sampleFormData";
import {
  hasFailedCheck,
  isBranchManager,
  NEXT_RESULT,
  nextBulkAccept,
  nextReady,
  readyPatch,
  readyToShipBlocker,
  reconcile,
} from "./utils/inspectionRules";

const toRow = (articleId: string, i: IInspection): InspectionRow => ({
  ...i,
  id: `${articleId}::${i.id}`,
  articleId,
  inspectionId: i.id,
});

/**
 * Final goods inspections with quality checkpoints.
 * With `articleId`: one style (Sourcing → Inspections). Without: every style
 * (Product Development → Inspection), grouped by style — same data.
 */
export default function InspectionsPage({ articleId }: { articleId?: string }) {
  const allStyles = useAllStyles();
  const styles = useMemo(() => (articleId ? [articleId] : allStyles.map((s) => s.style)), [articleId, allStyles]);
  const workspaces = useWorkspacesOf(styles);
  const [styleSearch, setStyleSearch] = useState("");
  // All-styles page: the search keeps only the styles whose number (or Article-PO-Color) matches.
  const q = styleSearch.trim().toLowerCase();
  const inspections = workspaces
    .flatMap(({ style, ws }) => ws.inspections.map((i) => toRow(style, i)))
    .filter((r) => !q || r.articleId.toLowerCase().includes(q) || r.articlePoColor.toLowerCase().includes(q));
  const withInspections = [...new Set(inspections.map((r) => r.articleId))];
  const shownStyles = workspaces.map(({ style }) => style).filter((style) => withInspections.includes(style));

  const role = useAppSelector((s) => s.auth.userInformation.role);
  const colorwayItems = useAppSelector((s) => s.colorway.items);
  const supplierList = useSupplierList();
  const canBulkAccept = isBranchManager(role);

  const [picked, setPicked] = useState<string[]>(() => (inspections[0] ? [inspections[0].id] : []));
  const [formState, setFormState] = useState<InspectionFormState>({ open: false });
  const [deleting, setDeleting] = useState<InspectionRow>();
  const [commenting, setCommenting] = useState<InspectionCommentTarget>();
  const [bulkCommentFor, setBulkCommentFor] = useState<string>();
  const [exporting, setExporting] = useState(false);

  const methods = useForm<InspectionFormType>({
    resolver: yupResolver(inspectionSchema),
    defaultValues: toFormValues(articleId ?? ""),
  });

  // PO and colorway lists follow the Article picked in the form.
  const formStyle = useWatch({ control: methods.control, name: "style" });
  const poOptions = formStyle ? [...new Set(getWorkspace(formStyle).pos.map((p) => p.po))] : [];
  const articleColorways = [
    ...new Set(
      Object.values(colorwayItems)
        .filter((c) => c.articleIds.includes(formStyle) && c.active)
        .map((c) => c.colorway)
    ),
  ];
  const colorwayOptions = articleColorways.length ? articleColorways : ACTIVE_COLORWAYS;

  /** Passed Colorways (FGI) options: colorways inspected in the same style and batch, then the style's colorways. */
  // Supplier tab names first, then the sample suppliers; one list for form and grid.
  const supplierOptions = [...new Set([...supplierList.map((s) => s.name), ...SUPPLIER_OPTIONS.map((o) => o.value)])];
  const passedOptionsOf = (row: InspectionRow) => {
    const inBatch = inspections
      .filter((r) => r.articleId === row.articleId && r.batch.trim() === row.batch.trim())
      .map((r) => r.colorway);
    const ofStyle = Object.values(colorwayItems)
      .filter((c) => c.articleIds.includes(row.articleId) && c.active)
      .map((c) => c.colorway);
    return [...new Set([...inBatch, ...(ofStyle.length ? ofStyle : ACTIVE_COLORWAYS)].filter(Boolean))];
  };

  // Rows the grid's column filters leave visible (null = not reported yet).
  const [visibleIds, setVisibleIds] = useState<string[] | null>(null);
  const onVisibleChange = useCallback((rows: InspectionRow[]) => {
    const ids = rows.map((r) => r.id);
    setVisibleIds((prev) => (prev && prev.length === ids.length && prev.every((id, i) => id === ids[i]) ? prev : ids));
  }, []);

  // Shown in table order, one after another — only rows still visible in the table.
  const selected = inspections.filter(
    (i) => picked.includes(i.id) && (!visibleIds || visibleIds.includes(i.id))
  );

  const patch = (row: InspectionRow, p: Partial<IInspection> | ((i: IInspection) => Partial<IInspection>)) =>
    updateWorkspace(row.articleId, (ws) => ({
      inspections: ws.inspections.map((i) =>
        i.id === row.inspectionId ? { ...i, ...(typeof p === "function" ? p(i) : p) } : i
      ),
    }));

  const cycleCheck = (ins: InspectionRow, check: InspectionCheck) =>
    patch(ins, (i) => {
      const checks = { ...i.checks, [check]: NEXT_RESULT[i.checks[check] ?? ""] };
      const next = { ...i, checks, state: stateFromChecks(checks) };
      return { checks, state: next.state, ...reconcile(next) };
    });

  const cycleReady = (ins: InspectionRow) => {
    const next = nextReady(ins);
    const blocker = readyToShipBlocker(ins);
    if (next && blocker) {
      toast.error(`Can't mark Ready to Ship: ${blocker}`);
      return;
    }
    patch(ins, readyPatch(next));
  };

  const cycleBulk = (ins: InspectionRow) => {
    if (hasFailedCheck(ins)) return toast.error("Bulk Accept stays red while a checkpoint is failed.");
    patch(ins, { bulkAccept: nextBulkAccept(ins, canBulkAccept), bulkAccepted: undefined });
  };

  const setComment = (row: InspectionRow, key: string, comment: ICellComment | null) =>
    patch(row, (i) => {
      const cellComments = { ...i.cellComments };
      if (comment) cellComments[key] = comment;
      else delete cellComments[key];
      return { cellComments };
    });

  /** Rows only move inside their own style. */
  const move = (ids: string[], targetId: string, after: boolean) => {
    const target = inspections.find((r) => r.id === targetId);
    if (!target) return;
    const sameStyle = inspections.filter((r) => ids.includes(r.id) && r.articleId === target.articleId);
    if (sameStyle.length < ids.length) toast.info("Rows only move within their own style.");
    const moveIds = sameStyle.map((r) => r.inspectionId);
    if (!moveIds.length) return;
    updateWorkspace(target.articleId, (ws) => {
      const moving = ws.inspections.filter((i) => moveIds.includes(i.id));
      const rest = ws.inspections.filter((i) => !moveIds.includes(i.id));
      const at = rest.findIndex((i) => i.id === target.inspectionId) + (after ? 1 : 0);
      return { inspections: [...rest.slice(0, at), ...moving, ...rest.slice(at)] };
    });
  };

  const openForm = (item?: InspectionRow) => {
    methods.reset(toFormValues(item?.articleId ?? articleId ?? "", item));
    setFormState({ open: true, item });
  };

  const onSubmit = (d: InspectionFormType) => {
    const editing = formState.item;
    if (editing) {
      patch(editing, toInspectionPatch({ ...d, style: editing.articleId }));
      toast.success("Inspection updated");
    } else {
      const created = toInspection(d);
      updateWorkspace(d.style, (ws) => ({ inspections: [created, ...ws.inspections] }));
      setPicked((p) => [...p, toRow(d.style, created).id]);
      toast.success("Inspection created");
    }
    setFormState({ open: false });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    updateWorkspace(deleting.articleId, (ws) => ({
      inspections: ws.inspections.filter((i) => i.id !== deleting.inspectionId),
    }));
    setPicked((p) => p.filter((id) => id !== deleting.id));
    toast.success("Inspection deleted");
    setDeleting(undefined);
  };

  /** PDF of the selected Article-PO-Colors in a new tab; `print` opens the print dialog. */
  const openPdf = async (print: boolean) => {
    if (!selected.length) {
      toast.info("Tick at least one Article-PO-Color first.");
      return;
    }
    // Open the tab right away — browsers block pop-ups opened after an await.
    const tab = window.open("", "_blank");
    setExporting(true);
    const pickedStyles = [...new Set(selected.map((r) => r.articleId))];
    const scope = `Style ${pickedStyles.join(", ")}`;
    try {
      const pdf = await buildInspectionPdf(selected, scope);
      if (print) pdf.autoPrint();
      if (tab) {
        tab.location.href = String(pdf.output("bloburl"));
      } else {
        // Pop-ups blocked: download instead of leaving the page.
        pdf.save(`Inspections-${pickedStyles.join("-")}.pdf`);
        toast.info("Pop-ups are blocked, so the PDF was downloaded instead.");
      }
    } catch {
      tab?.close();
      toast.error("Couldn't create the PDF");
    } finally {
      setExporting(false);
    }
  };

  const allColumns = GetInspectionColumns<InspectionRow>({
    isSelected: (i) => picked.includes(i.id),
    onToggleSelect: (i) => setPicked((p) => (p.includes(i.id) ? p.filter((id) => id !== i.id) : [...p, i.id])),
    onPatch: (i, p) => patch(i, p),
    passedOptionsOf,
    supplierOptions,
    onEdit: openForm,
    onDelete: setDeleting,
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("inspections", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((key) => allColumns.filter((c) => c.key === key));

  const commented = inspections.find((i) => i.id === commenting?.id);
  const bulkCommented = inspections.find((i) => i.id === bulkCommentFor);

  return (
    <div className="space-y-4">
      {/* clip, not hidden: hidden would trap the sticky scroll arrows */}
      <section className="overflow-clip rounded-lg border border-light-dark bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            {!articleId && (
              <label className="flex h-11 w-72 items-center gap-2 rounded-md border border-light-dark bg-white px-2">
                <Search className="size-4 shrink-0 text-secondary-gary" />
                <input
                  value={styleSearch}
                  onChange={(e) => setStyleSearch(e.target.value)}
                  placeholder="Search style..."
                  aria-label="Search inspections by style"
                  className="w-full bg-transparent text-sm outline-none"
                />
                {styleSearch && (
                  <button
                    type="button"
                    onClick={() => setStyleSearch("")}
                    aria-label="Clear style search"
                    className="text-secondary-gary hover:text-secondary"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </label>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              disabled={exporting}
              onClick={() => void openPdf(false)}
              className="h-11 gap-1.5"
              title="Open the selected quality checkpoints as a PDF in a new tab"
            >
              <FileText className="size-4" /> PDF
            </Button>
            <Button
              variant="outline"
              disabled={exporting}
              onClick={() => void openPdf(true)}
              className="h-11 gap-1.5"
              title="Print the selected quality checkpoints"
            >
              <Printer className="size-4" /> Print
            </Button>
            <RearrangeMenu
              order={layout.order}
              labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
              onChange={layout.setOrder}
              onReset={layout.reset}
            />
            <Button onClick={() => openForm()} className="h-11 gap-1.5 bg-primary text-white hover:bg-primary/90">
              <Plus className="size-4" /> New Inspection
            </Button>
          </div>
        </header>
        <CommentGrid
          columns={columns}
          rows={inspections}
          emptyMessage={q ? `No inspections for "${styleSearch.trim()}"` : "No inspections yet"}
          groups={articleId ? undefined : shownStyles.map((style) => ({ key: style, label: `Style ${style}` }))}
          groupOf={(r) => r.articleId}
          onMove={move}
          onColumnMove={layout.move}
          onVisibleChange={onVisibleChange}
          onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
          onResetComment={(row, column) => setComment(row, column.key, null)}
        />
      </section>

      {selected.length === 0 && (visibleIds?.length ?? inspections.length) > 0 && (
        <p className="rounded-lg border border-dashed border-light-dark p-6 text-center text-sm text-secondary-gary">
          Tick an Article-PO-Color above to see its quality checkpoints.
        </p>
      )}
      {selected.map((ins) => (
        <QualityCheckpoints
          key={ins.id}
          inspection={ins}
          canBulkAccept={canBulkAccept}
          onCycle={(c) => cycleCheck(ins, c)}
          onCycleReady={() => cycleReady(ins)}
          onCycleBulk={() => cycleBulk(ins)}
          onEditBulkComment={() => setBulkCommentFor(ins.id)}
          onResetBulkComment={() => patch(ins, { bulkComment: undefined })}
        />
      ))}

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.articlePoColor}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(commented, commenting.key, commentText(c.html) || c.color ? c : null);
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      {bulkCommented && (
        <CommentModal
          key={`bulk-${bulkCommented.id}`}
          context={`Bulk Accept · ${bulkCommented.articlePoColor}`}
          initial={bulkCommented.bulkComment}
          onSave={(c) => {
            patch(bulkCommented, { bulkComment: commentText(c.html) || c.color ? c : undefined });
            setBulkCommentFor(undefined);
          }}
          onClose={() => setBulkCommentFor(undefined)}
        />
      )}

      <FormProvider {...methods}>
        <InspectionFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          poOptions={poOptions}
          colorwayOptions={colorwayOptions}
          supplierOptions={supplierOptions}
          styleOptions={articleId ? undefined : styles}
          onSubmit={onSubmit}
          onCancel={() => setFormState({ open: false })}
        />
      </FormProvider>

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title="Delete inspection?"
        description={`${deleting?.articlePoColor ?? "This inspection"} and its pictures, comment and checkpoints will be removed.`}
      />
    </div>
  );
}
