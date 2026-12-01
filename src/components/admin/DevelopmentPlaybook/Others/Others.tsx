"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { IOtherOption } from "@/src/types/playbook";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useClientPagination } from "../../Materials/hooks/useClientPagination";
import { playbookActions, usePlaybookStore } from "../hooks/usePlaybookStore";
import OtherOptionFormModal from "./OtherOptionFormModal";
import OthersTable from "./OthersTable";
import { OtherOptionFormType, otherOptionSchema } from "./Schema";
import { GetOtherOptionColumns } from "./TableColumns/OtherOptionColumns";
import {
  OtherOptionFilterField,
  OtherOptionFilters,
  OtherOptionFormState,
} from "./types";
import {
  applyFilters,
  filterOptionsOf,
  isDuplicateOption,
  toFormValues,
  toOptionPayload,
  typesOf,
} from "./utils/otherOptionFormData";

/**
 * Development Playbook → Others: custom option lists, e.g. Fit → Slim,
 * Regular, Relax — created here, picked later in the matching field.
 */
export default function OthersPage() {
  const { options } = usePlaybookStore();
  const [formState, setFormState] = useState<OtherOptionFormState>({ open: false });
  const [deleting, setDeleting] = useState<IOtherOption>();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<OtherOptionFilters>({});

  const types = useMemo(() => typesOf(options), [options]);

  const methods = useForm<OtherOptionFormType>({
    resolver: yupResolver(otherOptionSchema),
    defaultValues: toFormValues(),
  });

  const openForm = (item?: IOtherOption) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const onSubmit = (data: OtherOptionFormType) => {
    const editing = formState.item;
    if (isDuplicateOption(options, data, editing?.id)) {
      methods.setError("name", {
        message: `"${data.name.trim()}" already exists in ${data.type.trim()}`,
      });
      return;
    }
    const payload = toOptionPayload(data, types);
    if (editing) {
      playbookActions.updateOption(editing.id, payload);
      toast.success(`"${payload.name}" updated`);
    } else {
      playbookActions.addOption(payload);
      toast.success(`"${payload.name}" added to ${payload.type}`);
    }
    closeForm();
  };

  const confirmDelete = () => {
    if (!deleting) return;
    playbookActions.deleteOption(deleting.id);
    toast.success(`"${deleting.name}" deleted`);
    setDeleting(undefined);
  };

  const filtered = useMemo(
    () => applyFilters(options, filters, search),
    [options, filters, search]
  );
  const pagination = useClientPagination(filtered);

  const filterOptions = useMemo(
    () => ({
      name: filterOptionsOf(options, "name"),
      type: filterOptionsOf(options, "type"),
      applicationArea: filterOptionsOf(options, "applicationArea"),
    }),
    [options]
  );

  const columns = GetOtherOptionColumns({
    onEdit: openForm,
    onDelete: setDeleting,
    filters,
    filterOptions,
    onFilterChange: (field: OtherOptionFilterField, value: string[]) => {
      setFilters((prev) => ({ ...prev, [field]: value }));
      pagination.resetPage();
    },
  });

  return (
    <div>
      <OthersTable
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
        createTitle="Create"
        setIsModalOpen={() => openForm()}
      />

      <FormProvider {...methods}>
        <OtherOptionFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          onSubmit={onSubmit}
          onCancel={closeForm}
          typeSuggestions={types}
        />
      </FormProvider>

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title={`Delete "${deleting?.name ?? ""}"?`}
        description={`It will no longer be selectable in ${deleting?.type ?? "its list"}.`}
      />
    </div>
  );
}
