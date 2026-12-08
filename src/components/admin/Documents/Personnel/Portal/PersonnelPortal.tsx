"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { IPersonnelDocument } from "@/src/types/document";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useClientPagination } from "../../../Materials/hooks/useClientPagination";
import {
  documentActions,
  newDocumentId,
  useDocumentStore,
} from "../../hooks/useDocumentStore";
import { useDocumentImagePreview } from "../../hooks/useDocumentImagePreview";
import { downloadDocument, openDocument } from "../../utils/documentUtils";
import PersonnelDocumentFormModal from "./PersonnelDocumentFormModal";
import PersonnelDocumentsTable from "./PersonnelDocumentsTable";
import { PersonnelDocumentFormType, personnelDocumentSchema } from "./Schema";
import { GetPersonnelDocumentColumns } from "./TableColumns/PersonnelDocumentColumns";
import {
  PersonnelDocumentFilterField,
  PersonnelDocumentFilters,
  PersonnelDocumentFormState,
} from "./types";
import {
  applyFilters,
  filterOptionsOf,
  toPersonnelDocument,
  toFormValues,
} from "./utils/personnelDocumentFormData";

/** Document → Personnel → Portal: certificates and documents per person. */
export default function PersonnelPortalPage() {
  const { personnel } = useDocumentStore();
  const [formState, setFormState] = useState<PersonnelDocumentFormState>({ open: false });
  const [deleting, setDeleting] = useState<IPersonnelDocument>();
  const [isPending, setIsPending] = useState(false);
  const [search, setSearch] = useState("");
  const { previewProps, openPreview } = useDocumentImagePreview();
  const [filters, setFilters] = useState<PersonnelDocumentFilters>({});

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
      const record = await toPersonnelDocument(
        editing?.id ?? newDocumentId("pd"),
        data,
        editing
      );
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

  const filtered = useMemo(
    () => applyFilters(personnel, filters, search),
    [personnel, filters, search]
  );
  const pagination = useClientPagination(filtered);

  const filterOptions = useMemo(
    () => ({
      name: filterOptionsOf(personnel, "name"),
      documentType: filterOptionsOf(personnel, "documentType"),
      description: filterOptionsOf(personnel, "description"),
      file: filterOptionsOf(personnel, "file"),
      personName: filterOptionsOf(personnel, "personName"),
    }),
    [personnel]
  );

  const columns = GetPersonnelDocumentColumns({
    onOpen: (item) => openDocument(item.id),
    onDownload: (item) => downloadDocument(item),
    onPreviewImage: openPreview,
    onEdit: openForm,
    onDelete: setDeleting,
    filters,
    filterOptions,
    onFilterChange: (field: PersonnelDocumentFilterField, value: string[]) => {
      setFilters((prev) => ({ ...prev, [field]: value }));
      pagination.resetPage();
    },
  });

  return (
    <div>
      <PersonnelDocumentsTable
        columns={columns}
        data={pagination.pagedItems}
        totalItems={pagination.totalItems}
        currentPage={pagination.currentPage}
        itemsPerPage={pagination.itemsPerPage}
        setCurrentPage={pagination.setCurrentPage}
        setItemsPerPage={pagination.setItemsPerPage}
        search={search}
        handleSearchChange={(e) => {
          setSearch(e.target.value);
          pagination.resetPage();
        }}
        showCreateButton
        createTitle="Add Document"
        setIsModalOpen={() => openForm()}
      />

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
