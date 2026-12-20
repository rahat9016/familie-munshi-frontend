"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { IPersonnelDocument } from "@/src/types/document";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { documentActions, newDocumentId, useDocumentStore } from "../../hooks/useDocumentStore";
import { useDocumentImagePreview } from "../../hooks/useDocumentImagePreview";
import DocumentsToolbar from "../../shared/DocumentsToolbar";
import { documentViewerHref, downloadDocument } from "../../utils/documentUtils";
import PersonnelDocumentFormModal from "./PersonnelDocumentFormModal";
import { PersonnelDocumentFormType, personnelDocumentSchema } from "./Schema";
import { GetPersonnelDocumentColumns } from "./TableColumns/PersonnelDocumentColumns";
import { PersonnelDocumentCommentState, PersonnelDocumentFormState } from "./types";
import { searchDocuments, toPersonnelDocument, toFormValues } from "./utils/personnelDocumentFormData";

/** Document → Personnel → Portal: certificates and documents per person. */
export default function PersonnelDocumentsPage() {
  const router = useRouter();
  const { personnel } = useDocumentStore();
  const [formState, setFormState] = useState<PersonnelDocumentFormState>({ open: false });
  const [deleting, setDeleting] = useState<IPersonnelDocument>();
  const [commenting, setCommenting] = useState<PersonnelDocumentCommentState>();
  const [isPending, setIsPending] = useState(false);
  const [search, setSearch] = useState("");
  const { previewProps, openPreview } = useDocumentImagePreview();

  const methods = useForm<PersonnelDocumentFormType>({
    resolver: yupResolver(personnelDocumentSchema),
    defaultValues: toFormValues(),
  });

  const openForm = (item?: IPersonnelDocument) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const onSubmit = async (data: PersonnelDocumentFormType) => {
    const editing = formState.item;
    setIsPending(true);
    try {
      const record = await toPersonnelDocument(editing?.id ?? newDocumentId("pd"), data, editing);
      if (editing) {
        documentActions.updatePersonnel(editing.id, record);
        toast.success(`"${record.name}" updated`);
      } else {
        documentActions.addPersonnel(record);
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
    documentActions.deletePersonnel(deleting.id);
    toast.success(`"${deleting.name}" deleted`);
    setDeleting(undefined);
  };

  const rows = useMemo(() => searchDocuments(personnel, search), [personnel, search]);

  const allColumns = GetPersonnelDocumentColumns({
    onOpen: (item) => router.push(documentViewerHref(item.id)),
    onDownload: (item) => void downloadDocument(item),
    onPreviewImage: openPreview,
    onEdit: openForm,
    onDelete: setDeleting,
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("personnel-documents", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));
  const commented = personnel.find((d) => d.id === commenting?.id);

  return (
    <div>
      <DocumentsToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search document, person or file..."
        rearrange={
          <RearrangeMenu
            order={layout.order}
            labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
            onChange={layout.setOrder}
            onReset={layout.reset}
          />
        }
        addLabel="Add Documents"
        title="Personnel Portal"
        onAdd={() => openForm()}
      />

      <div className="overflow-hidden rounded-lg border border-light-dark bg-white">
        <CommentGrid
          columns={columns}
          rows={rows}
          emptyMessage="No documents yet — add certificates or personal documents."
          showCount
          onMove={search ? undefined : documentActions.movePersonnel}
          onColumnMove={layout.move}
          onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
          onResetComment={(row, column) => documentActions.setPersonnelComment(row.id, column.key, null)}
        />
      </div>

      <FormProvider {...methods}>
        <PersonnelDocumentFormModal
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
            documentActions.setPersonnelComment(commented.id, commenting.key, commentText(c.html) || c.color ? c : null);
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
