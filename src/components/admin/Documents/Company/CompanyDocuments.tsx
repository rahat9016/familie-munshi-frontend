"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { ICompanyDocument } from "@/src/types/document";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { documentActions, newDocumentId, useDocumentStore } from "../hooks/useDocumentStore";
import { useDocumentImagePreview } from "../hooks/useDocumentImagePreview";
import DocumentsToolbar from "../shared/DocumentsToolbar";
import { documentViewerHref, downloadDocument } from "../utils/documentUtils";
import CompanyDocumentFormModal from "./CompanyDocumentFormModal";
import { CompanyDocumentFormType, companyDocumentSchema } from "./Schema";
import { GetCompanyDocumentColumns } from "./TableColumns/CompanyDocumentColumns";
import { CompanyDocumentCommentState, CompanyDocumentFormState } from "./types";
import { searchDocuments, toCompanyDocument, toFormValues } from "./utils/companyDocumentFormData";

/** Document → Company: trainings, guidelines and company certificates. */
export default function CompanyDocumentsPage() {
  const router = useRouter();
  const { company } = useDocumentStore();
  const [formState, setFormState] = useState<CompanyDocumentFormState>({ open: false });
  const [deleting, setDeleting] = useState<ICompanyDocument>();
  const [commenting, setCommenting] = useState<CompanyDocumentCommentState>();
  const [isPending, setIsPending] = useState(false);
  const [search, setSearch] = useState("");
  const { previewProps, openPreview } = useDocumentImagePreview();

  const methods = useForm<CompanyDocumentFormType>({
    resolver: yupResolver(companyDocumentSchema),
    defaultValues: toFormValues(),
  });

  const openForm = (item?: ICompanyDocument) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const onSubmit = async (data: CompanyDocumentFormType) => {
    const editing = formState.item;
    setIsPending(true);
    try {
      const record = await toCompanyDocument(editing?.id ?? newDocumentId("cd"), data, editing);
      if (editing) {
        documentActions.updateCompany(editing.id, record);
        toast.success(`"${record.name}" updated`);
      } else {
        documentActions.addCompany(record);
        toast.success(`"${record.name}" added`);
      }
      closeForm();
    } catch {
      toast.error("Could not save the file — try a smaller one.");
    } finally {
      setIsPending(false);
    }
  };

  const confirmDelete = () => {
    if (!deleting) return;
    documentActions.deleteCompany(deleting.id);
    toast.success(`"${deleting.name}" deleted`);
    setDeleting(undefined);
  };

  const rows = useMemo(() => searchDocuments(company, search), [company, search]);

  const allColumns = GetCompanyDocumentColumns({
    onOpen: (item) => router.push(documentViewerHref(item.id)),
    onDownload: (item) => void downloadDocument(item),
    onPreviewImage: openPreview,
    onEdit: openForm,
    onDelete: setDeleting,
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("company-documents", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));
  const commented = company.find((d) => d.id === commenting?.id);

  return (
    <div>
      <DocumentsToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search document, type or file..."
        rearrange={
          <RearrangeMenu
            order={layout.order}
            labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
            onChange={layout.setOrder}
            onReset={layout.reset}
          />
        }
        addLabel="Add Documents"
        onAdd={() => openForm()}
      />

      <div className="overflow-hidden rounded-lg border border-light-dark bg-white">
        <CommentGrid
          columns={columns}
          rows={rows}
          emptyMessage="No documents yet — add trainings, guidelines or certificates."
          showCount
          onMove={search ? undefined : documentActions.moveCompany}
          onColumnMove={layout.move}
          onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
          onResetComment={(row, column) => documentActions.setCompanyComment(row.id, column.key, null)}
        />
      </div>

      <FormProvider {...methods}>
        <CompanyDocumentFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          onSubmit={onSubmit}
          onCancel={closeForm}
          isPending={isPending}
          currentFileName={formState.item?.file?.name}
        />
      </FormProvider>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            documentActions.setCompanyComment(commented.id, commenting.key, commentText(c.html) || c.color ? c : null);
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <ImagePreviewModal {...previewProps} size="large" />

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title={`Delete "${deleting?.name ?? ""}"?`}
        description="The document and its stored file will be removed."
      />
    </div>
  );
}
