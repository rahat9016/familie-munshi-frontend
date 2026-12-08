"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { ISize } from "@/src/types/sizeChart";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useClientPagination } from "../../Materials/hooks/useClientPagination";
import {
  sizeChartActions,
  useSizeChartStore,
} from "../hooks/useSizeChartStore";
import { SizeFormType, sizeSchema } from "./Schema";
import SizeFormModal from "./SizeFormModal";
import SizesTable from "./SizesTable";
import { GetSizeColumns } from "./TableColumns/SizeColumns";
import { SizeFilterField, SizeFilters, SizeFormState } from "./types";
import {
  applySizeFilters,
  isDuplicateSize,
  sizeFilterOptions,
  toFormValues,
  toSizePayload,
} from "./utils/sizeFormData";

/**
 * Master size list. Size Types — regional equivalents shown on the website —
 * are set in the Add / Edit modal; Price Tag is ticked right in the table
 * (sizes sent to the website for the relevant article).
 */
export default function SizesPage() {
  const { sizes, ranges } = useSizeChartStore();
  const [formState, setFormState] = useState<SizeFormState>({ open: false });
  const [deleting, setDeleting] = useState<ISize>();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<SizeFilters>({});

  const methods = useForm<SizeFormType>({
    resolver: yupResolver(sizeSchema),
    defaultValues: toFormValues(),
  });

  const openForm = (item?: ISize) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const onSubmit = (data: SizeFormType) => {
    const editing = formState.item;
    if (isDuplicateSize(sizes, data, editing?.id)) {
      methods.setError("name", {
        message: `"${data.name}" already exists as ${data.dimensionType}`,
      });
      return;
    }
    const payload = toSizePayload(data);
    const changed =
      editing &&
      (editing.name !== payload.name ||
        editing.dimensionType !== payload.dimensionType);
    if (editing && changed && usedIn(editing).length) {
      methods.setError("name", {
        message: `Used in ${usedIn(editing).length} size range(s) — remove it there first`,
      });
      return;
    }
    if (editing) {
      sizeChartActions.updateSize(editing.id, payload);
      toast.success(`Size "${payload.name}" updated`);
    } else {
      sizeChartActions.addSize({ ...payload, priceTag: false });
      toast.success(`Size "${payload.name}" added`);
    }
    closeForm();
  };

  // Sizes still used by a range can't be deleted silently.
  const usedIn = (size: ISize) =>
    ranges.filter((r) => r.selection[size.dimensionType].includes(size.name));

  const confirmDelete = () => {
    if (!deleting) return;
    sizeChartActions.deleteSize(deleting.id);
    toast.success(`Size "${deleting.name}" deleted`);
    setDeleting(undefined);
  };

  const filtered = useMemo(
    () => applySizeFilters(sizes, filters, search),
    [sizes, filters, search]
  );

  const filterOptions = useMemo(
    () => ({
      name: sizeFilterOptions(sizes, "name"),
      dimensionType: sizeFilterOptions(sizes, "dimensionType"),
      priceTag: sizeFilterOptions(sizes, "priceTag"),
    }),
    [sizes]
  );

  const pagination = useClientPagination(filtered);

  const columns = GetSizeColumns({
    onEdit: openForm,
    onDelete: setDeleting,
    onTogglePriceTag: (item, checked) =>
      sizeChartActions.updateSize(item.id, { priceTag: checked }),
    filters,
    filterOptions,
    onFilterChange: (field: SizeFilterField, value: string[]) => {
      setFilters((prev) => ({ ...prev, [field]: value }));
      pagination.resetPage();
    },
  });

  const deletingUsage = deleting ? usedIn(deleting) : [];

  return (
    <div>
      <SizesTable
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
        createTitle="Add New Size"
        setIsModalOpen={() => openForm()}
      />

      <FormProvider {...methods}>
        <SizeFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          onSubmit={onSubmit}
          onCancel={closeForm}
        />
      </FormProvider>

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title={`Delete size "${deleting?.name ?? ""}"?`}
        description={
          deletingUsage.length
            ? `Used in ${deletingUsage.length} size range(s): ${deletingUsage
                .map((r) => r.name)
                .join(
                  ", "
                )}. Those ranges keep the name but it won't be selectable anymore.`
            : "This size will be removed from the master list."
        }
      />
    </div>
  );
}
