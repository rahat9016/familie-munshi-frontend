"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { useUrlParam } from "@/src/hooks/useUrlParam";
import { ICellComment } from "@/src/types/common/cellComment";
import { ISupplierRequest, SR_TYPES } from "@/src/types/styleWorkspace";
import { patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useStyleProperties } from "../../hooks/useStyleProperties";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import SectionCard from "../../shared/SectionCard";
import { ArticleRouteParams } from "../../utils/workspaceUtils";
import StoredPdfViewer from "../../shared/StoredPdfViewer";
import SupplierRequestDetail from "./Detail/SupplierRequestDetail";
import { SupplierRequestFormType, supplierRequestSchema } from "./Schema";
import SupplierRequestFormModal from "./SupplierRequestFormModal";
import { GetSupplierRequestColumns } from "./TableColumns/SupplierRequestColumns";
import { GridCommentTarget, SupplierRequestFormState } from "./types";
import {
  commentSyncPatch,
  toFormValues,
  toSupplierRequest,
  toSupplierRequestPatch,
  workspaceDataSheets,
} from "./utils/supplierRequestFormData";

/** Style → Sourcing → Supplier Request: requests grouped by SR type (PDF p.24, review 28.12.2026). */
export default function SupplierRequestsPage({ route }: { route: ArticleRouteParams }) {
  const { articleId } = route;
  const ws = useWorkspace(articleId);
  const { supplierRequests, samples, reviews, promoteStatus } = ws;
  const { p } = useStyleProperties(articleId);
  const factories = useSupplierList();
  const [openId, setOpenId] = useUrlParam("request", ["view", "package", "packageTab"]);
  const [formState, setFormState] = useState<SupplierRequestFormState>({ open: false });
  const [deleting, setDeleting] = useState<ISupplierRequest>();
  const [viewing, setViewing] = useState<ISupplierRequest>();
  const [commenting, setCommenting] = useState<GridCommentTarget>();
  const methods = useForm<SupplierRequestFormType>({ resolver: yupResolver(supplierRequestSchema), defaultValues: toFormValues() });

  const { imageSheets, specSheets, boms, sizeCharts } = ws;
  const dataSheets = useMemo(
    () => workspaceDataSheets({ imageSheets, specSheets, boms, sizeCharts, reviews }),
    [imageSheets, specSheets, boms, sizeCharts, reviews]
  );
  const patch = (id: string, change: Partial<ISupplierRequest>) =>
    updateWorkspace(articleId, (ws) => ({ supplierRequests: patchById(ws.supplierRequests, id, change) }));

  // Promoting the style brings its comment sheets into every request's data sheets.
  useEffect(() => {
    if (!supplierRequests.some((s) => commentSyncPatch(s, reviews, promoteStatus))) return;
    updateWorkspace(articleId, (ws) => ({
      supplierRequests: ws.supplierRequests.map((s) => {
        const change = commentSyncPatch(s, ws.reviews, ws.promoteStatus);
        return change ? { ...s, ...change } : s;
      }),
    }));
  }, [articleId, supplierRequests, reviews, promoteStatus]);

  const openForm = (item?: ISupplierRequest) => {
    methods.reset(toFormValues(item, p.supplier));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const onSubmit = (d: SupplierRequestFormType, mode: "save" | "new" | "go") => {
    const editing = formState.item;
    const name = d.name.trim().toLowerCase();
    if (supplierRequests.some((s) => s.id !== editing?.id && s.name.toLowerCase() === name)) {
      methods.setError("name", { message: "A supplier request with this name already exists" });
      return;
    }
    if (editing) {
      patch(editing.id, toSupplierRequestPatch(d));
      toast.success(`Supplier request "${d.name.trim()}" updated`);
      closeForm();
      return;
    }
    const sr = toSupplierRequest(d, dataSheets, promoteStatus);
    updateWorkspace(articleId, (ws) => ({ supplierRequests: [...ws.supplierRequests, sr] }));
    toast.success(`Supplier request "${sr.name}" created`);
    methods.reset(toFormValues(undefined, p.supplier));
    if (mode !== "new") closeForm();
    if (mode === "go") setOpenId(sr.id);
  };

  const move = (ids: string[], targetId: string, after: boolean) =>
    updateWorkspace(articleId, (ws) => {
      const moving = ws.supplierRequests.filter((s) => ids.includes(s.id));
      const rest = ws.supplierRequests.filter((s) => !ids.includes(s.id));
      const at = rest.findIndex((s) => s.id === targetId) + (after ? 1 : 0);
      return { supplierRequests: [...rest.slice(0, at), ...moving, ...rest.slice(at)] };
    });

  const setComment = (id: string, key: string, comment: ICellComment | null) =>
    updateWorkspace(articleId, (ws) => ({
      supplierRequests: ws.supplierRequests.map((s) => {
        if (s.id !== id) return s;
        const cellComments = { ...s.cellComments };
        if (comment) cellComments[key] = comment;
        else delete cellComments[key];
        return { ...s, cellComments };
      }),
    }));

  const allColumns = GetSupplierRequestColumns({
    promoteStatus,
    onOpen: (s) => setOpenId(s.id),
    onOpenPdf: setViewing,
    onPatch: (s, change) => patch(s.id, change),
    onEdit: openForm,
    onDelete: setDeleting,
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("supplier-requests", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((key) => allColumns.filter((c) => c.key === key));

  // CommentGrid adds the row count to each label.
  const groups = SR_TYPES.filter((t) => supplierRequests.some((s) => s.srType === t)).map((t) => ({ key: t, label: t }));

  const open = supplierRequests.find((s) => s.id === openId);
  if (open) {
    return (
      <SupplierRequestDetail
        articleId={articleId}
        route={route}
        sr={open}
        samples={samples}
        dataSheets={dataSheets}
        onChange={(change) => patch(open.id, change)}
        onBack={() => setOpenId(undefined)}
      />
    );
  }

  const commented = supplierRequests.find((s) => s.id === commenting?.id);

  return (
    <SectionCard
      title="Supplier Requests"
      actions={
        <div className="flex items-center gap-2">
          <RearrangeMenu
            order={layout.order}
            labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
            onChange={layout.setOrder}
            onReset={layout.reset}
            className="h-9 gap-2 px-2 text-xs"
          />
          <button
            type="button"
            onClick={() => openForm()}
            className="inline-flex h-9 items-center gap-1 rounded-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90"
          >
            <Plus className="size-3.5" /> New Supplier Request
          </button>
        </div>
      }
    >
      <CommentGrid
        columns={columns}
        rows={supplierRequests}
        groups={groups}
        groupOf={(s) => s.srType}
        emptyMessage="No supplier requests yet."
        onMove={move}
        onColumnMove={layout.move}
        onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
        onResetComment={(row, column) => setComment(row.id, column.key, null)}
      />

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

      {viewing?.pdf && <StoredPdfViewer pdf={viewing.pdf} backLabel="Supplier Requests" onBack={() => setViewing(undefined)} />}

      <FormProvider {...methods}>
        <SupplierRequestFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          articleId={articleId}
          supplierOptions={factories.map((f) => f.name)}
          onSubmit={onSubmit}
          onCancel={closeForm}
        />
      </FormProvider>
      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) updateWorkspace(articleId, (ws) => ({ supplierRequests: ws.supplierRequests.filter((s) => s.id !== deleting.id) }));
          setDeleting(undefined);
        }}
        title={`Delete "${deleting?.name ?? ""}"?`}
        description="The request, its data package and PDF will be removed. Samples stay in the Samples tab."
      />
    </SectionCard>
  );
}
