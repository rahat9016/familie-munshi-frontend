"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { ICompanyDocument } from "@/src/types/document";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useClientPagination } from "../../Materials/hooks/useClientPagination";
import {
  documentActions,
  newDocumentId,
  useDocumentStore,
} from "../hooks/useDocumentStore";
import { useDocumentImagePreview } from "../hooks/useDocumentImagePreview";
import { downloadDocument, openDocument } from "../utils/documentUtils";
import CompanyDocumentFormModal from "./CompanyDocumentFormModal";
import CompanyDocumentsTable from "./CompanyDocumentsTable";
import { CompanyDocumentFormType, companyDocumentSchema } from "./Schema";
import { GetCompanyDocumentColumns } from "./TableColumns/CompanyDocumentColumns";
import {
  CompanyDocumentFilterField,
  CompanyDocumentFilters,
  CompanyDocumentFormState,
} from "./types";
import {
  applyFilters,
  filterOptionsOf,
  toCompanyDocument,
  toFormValues,
} from "./utils/companyDocumentFormData";

/** Document → Company: trainings, guidelines and company certificates. */
export default function CompanyDocumentsPage() {
  const { company } = useDocumentStore();
  const [formState, setFormState] = useState<CompanyDocumentFormState>({ open: false });
  const [deleting, setDeleting] = useState<ICompanyDocument>();
  const [isPending, setIsPending] = useState(false);
  const [search, setSearch] = useState("");
  const { previewProps, openPreview } = useDocumentImagePreview();
  const [filters, setFilters] = useState<CompanyDocumentFilters>({});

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
      const record = await toCompanyDocument(
        editing?.id ?? newDocumentId("cd"),
        data,
        editing
      );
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

  const filtered = useMemo(
    () => applyFilters(company, filters, search),
    [company, filters, search]
  );
  const pagination = useClientPagination(filtered);

  const filterOptions = useMemo(
    () => ({
      name: filterOptionsOf(company, "name"),
      documentType: filterOptionsOf(company, "documentType"),
      description: filterOptionsOf(company, "description"),
      file: filterOptionsOf(company, "file"),
    }),
    [company]
  );

  const columns = GetCompanyDocumentColumns({
    onOpen: (item) => openDocument(item.id),
    onDownload: (item) => downloadDocument(item),
    onPreviewImage: openPreview,
    onEdit: openForm,
    onDelete: setDeleting,
    filters,
    filterOptions,
    onFilterChange: (field: CompanyDocumentFilterField, value: string[]) => {
      setFilters((prev) => ({ ...prev, [field]: value }));
      pagination.resetPage();
    },
  });

  return (
    <div>
      <CompanyDocumentsTable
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
        createTitle="Add Documents"
        setIsModalOpen={() => openForm()}
      />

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
