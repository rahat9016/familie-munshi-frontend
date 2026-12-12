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
import { IInspection, INSPECTION_CHECKS, InspectionCheck } from "@/src/types/styleWorkspace";
import { yupResolver } from "@hookform/resolvers/yup";
import { FileText, Plus, Printer } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { ACTIVE_COLORWAYS } from "../../data/mockWorkspaceData";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import InspectionFormModal from "./InspectionFormModal";
import QualityCheckpoints from "./QualityCheckpoints";
import { InspectionFormType, inspectionSchema } from "./Schema";
import { GetInspectionColumns } from "./TableColumns/InspectionColumns";
import { InspectionCommentTarget, InspectionFormState } from "./types";
import { stateFromChecks, toFormValues, toInspection, toInspectionPatch } from "./utils/inspectionFormData";
import { buildInspectionPdf } from "./utils/inspectionPdf";
import {
  hasFailedCheck,
  isBranchManager,
  NEXT_RESULT,
  nextBulkAccept,
  readyToShipBlocker,
  reconcile,
} from "./utils/inspectionRules";

/** Sourcing → Inspections: final goods inspections with quality checkpoints. */
export default function InspectionsPage({ articleId }: { articleId: string }) {
  const { inspections, pos } = useWorkspace(articleId);
  const role = useAppSelector((s) => s.auth.userInformation.role);
  const colorwayItems = useAppSelector((s) => s.colorway.items);
  const canBulkAccept = isBranchManager(role);

  const [picked, setPicked] = useState<string[]>(() => (inspections[0] ? [inspections[0].id] : []));
  const [formState, setFormState] = useState<InspectionFormState>({ open: false });
  const [deleting, setDeleting] = useState<IInspection>();
  const [commenting, setCommenting] = useState<InspectionCommentTarget>();
  const [bulkCommentFor, setBulkCommentFor] = useState<string>();
  const [exporting, setExporting] = useState(false);

  const methods = useForm<InspectionFormType>({
    resolver: yupResolver(inspectionSchema),
    defaultValues: toFormValues(),
  });

  const articleColorways = Object.values(colorwayItems)
    .filter((c) => c.articleIds.includes(articleId) && c.active)
    .map((c) => c.colorway);
  const colorwayOptions = articleColorways.length ? articleColorways : ACTIVE_COLORWAYS;

  // Shown in table order, one after another.
  const selected = inspections.filter((i) => picked.includes(i.id));

  const patch = (id: string, p: Partial<IInspection> | ((i: IInspection) => Partial<IInspection>)) =>
    updateWorkspace(articleId, (ws) => ({
      inspections: ws.inspections.map((i) => (i.id === id ? { ...i, ...(typeof p === "function" ? p(i) : p) } : i)),
    }));

  const cycleCheck = (ins: IInspection, check: InspectionCheck) =>
    patch(ins.id, (i) => {
      const checks = { ...i.checks, [check]: NEXT_RESULT[i.checks[check] ?? ""] };
      const next = { ...i, checks, state: stateFromChecks(checks, INSPECTION_CHECKS.length) };
      return { checks, state: next.state, ...reconcile(next) };
    });

  const toggleReady = (ins: IInspection) => {
    const blocker = readyToShipBlocker(ins);
    if (!ins.readyToShip && blocker) {
      toast.error(`Can't mark Ready to Ship: ${blocker}`);
      return;
    }
    patch(ins.id, { readyToShip: !ins.readyToShip });
  };

  const cycleBulk = (ins: IInspection) => {
    if (hasFailedCheck(ins)) return toast.error("Bulk Accept stays red while a checkpoint is failed.");
    if (!canBulkAccept) return toast.error("Only a branch manager can change Bulk Accept.");
    patch(ins.id, { bulkAccept: nextBulkAccept(ins), bulkAccepted: undefined });
  };

  const setComment = (id: string, key: string, comment: ICellComment | null) =>
    patch(id, (i) => {
      const cellComments = { ...i.cellComments };
      if (comment) cellComments[key] = comment;
      else delete cellComments[key];
      return { cellComments };
    });

  const move = (ids: string[], targetId: string, after: boolean) =>
    updateWorkspace(articleId, (ws) => {
      const moving = ws.inspections.filter((i) => ids.includes(i.id));
      const rest = ws.inspections.filter((i) => !ids.includes(i.id));
      const at = rest.findIndex((i) => i.id === targetId) + (after ? 1 : 0);
      return { inspections: [...rest.slice(0, at), ...moving, ...rest.slice(at)] };
    });

  const openForm = (item?: IInspection) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };

  const onSubmit = (d: InspectionFormType) => {
    const editing = formState.item;
    if (editing) {
      patch(editing.id, toInspectionPatch(d, articleId));
      toast.success("Inspection updated");
    } else {
      const created = toInspection(d, articleId);
      updateWorkspace(articleId, (ws) => ({ inspections: [created, ...ws.inspections] }));
      setPicked((p) => [...p, created.id]);
      toast.success("Inspection created");
    }
    setFormState({ open: false });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    updateWorkspace(articleId, (ws) => ({ inspections: ws.inspections.filter((i) => i.id !== deleting.id) }));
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
    try {
      const pdf = await buildInspectionPdf(selected, articleId);
      if (print) pdf.autoPrint();
      if (tab) {
        tab.location.href = String(pdf.output("bloburl"));
      } else {
        // Pop-ups blocked: download instead of leaving the page.
        pdf.save(`Inspections-${articleId}.pdf`);
        toast.info("Pop-ups are blocked, so the PDF was downloaded instead.");
      }
    } catch {
      tab?.close();
      toast.error("Couldn't create the PDF");
    } finally {
      setExporting(false);
    }
  };

  const allColumns = GetInspectionColumns({
    isSelected: (i) => picked.includes(i.id),
    onToggleSelect: (i) => setPicked((p) => (p.includes(i.id) ? p.filter((id) => id !== i.id) : [...p, i.id])),
    onPatch: (i, p) => patch(i.id, p),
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
          <h2 className="text-base font-semibold text-secondary">Inspections</h2>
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
          emptyMessage="No inspections yet"
          onMove={move}
          onColumnMove={layout.move}
          onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
          onResetComment={(row, column) => setComment(row.id, column.key, null)}
        />
      </section>

      {selected.length === 0 && inspections.length > 0 && (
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
          onToggleReady={() => toggleReady(ins)}
          onCycleBulk={() => cycleBulk(ins)}
          onEditBulkComment={() => setBulkCommentFor(ins.id)}
          onResetBulkComment={() => patch(ins.id, { bulkComment: undefined })}
        />
      ))}

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.articlePoColor}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(commenting.id, commenting.key, commentText(c.html) || c.color ? c : null);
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
            patch(bulkCommented.id, { bulkComment: commentText(c.html) || c.color ? c : undefined });
            setBulkCommentFor(undefined);
          }}
          onClose={() => setBulkCommentFor(undefined)}
        />
      )}

      <FormProvider {...methods}>
        <InspectionFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          poOptions={pos.map((p) => p.po)}
          colorwayOptions={colorwayOptions}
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
