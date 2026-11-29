"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { ISizeRange } from "@/src/types/sizeChart";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useClientPagination } from "../../Materials/hooks/useClientPagination";
import {
  sizeChartActions,
  useSizeChartStore,
} from "../hooks/useSizeChartStore";
import {
  applySelection,
  rangeSizesLabel,
  sizeRangeRoute,
  sortByMaster,
} from "../utils/sizeChartUtils";
import { SizeRangeFormType, sizeRangeSchema } from "./Schema";
import SelectSizesModal from "./SelectSizesModal";
import SizeRangeFormModal from "./SizeRangeFormModal";
import SizeRangesTable from "./SizeRangesTable";
import { GetSizeRangeColumns } from "./TableColumns/SizeRangeColumns";
import { SizeRangeFormState } from "./types";
import {
  sizeOptionsOf,
  toFormValues,
  toNewRange,
  toRangePatch,
} from "./utils/sizeRangeFormData";

/** Size range list: create, grade toggle, pick sizes, open detail. */
export default function SizeRangesPage() {
  const router = useRouter();
  const { ranges, sizes, templates } = useSizeChartStore();
  const [formState, setFormState] = useState<SizeRangeFormState>({
    open: false,
  });
  const [deleting, setDeleting] = useState<ISizeRange>();
  const [picking, setPicking] = useState<ISizeRange>();
  const [search, setSearch] = useState("");

  const sizeOptions = useMemo(() => sizeOptionsOf(sizes), [sizes]);
  const sizeMaster = useMemo(
    () => sizes.filter((s) => s.dimensionType === "Size"),
    [sizes]
  );

  const methods = useForm<SizeRangeFormType>({
    resolver: yupResolver(sizeRangeSchema),
    defaultValues: toFormValues(),
  });

  const openForm = (item?: ISizeRange) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const onSubmit = (data: SizeRangeFormType) => {
    const editing = formState.item;
    const name = data.name.trim();
    if (
      ranges.some(
        (r) =>
          r.id !== editing?.id && r.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      methods.setError("name", { message: `"${name}" already exists` });
      return;
    }
    if (editing) {
      sizeChartActions.updateRange(editing.id, toRangePatch(editing, data));
      toast.success(`Size range "${name}" updated`);
      closeForm();
    } else {
      const created = sizeChartActions.addRange(toNewRange(data));
      toast.success(`Size range "${name}" created`);
      closeForm();
      router.push(sizeRangeRoute(created.id));
    }
  };

  const savePicked = (names: string[]) => {
    if (!picking) return;
    const ordered = sortByMaster(names, sizes, "Size");
    sizeChartActions.updateRange(picking.id, (r) =>
      applySelection(r, "Size", ordered)
    );
    toast.success(
      `Sizes updated for "${picking.name}" — approve again in the range`
    );
    setPicking(undefined);
  };

  const usage = (r: ISizeRange) =>
    templates.filter((t) => t.sizeRangeId === r.id).length;

  const confirmDelete = () => {
    if (!deleting) return;
    sizeChartActions.deleteRange(deleting.id);
    toast.success(`Size range "${deleting.name}" deleted`);
    setDeleting(undefined);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ranges;
    return ranges.filter((r) =>
      `${r.name} ${r.defaultSize} ${rangeSizesLabel(r)}`
        .toLowerCase()
        .includes(q)
    );
  }, [ranges, search]);

  const pagination = useClientPagination(filtered);

  const columns = useMemo(
    () =>
      GetSizeRangeColumns({
        onToggle: (item, field, value) =>
          sizeChartActions.updateRange(item.id, { [field]: value }),
        onDimensionalChange: (item, dimensional) =>
          sizeChartActions.updateRange(item.id, { dimensional }),
        onPickSizes: setPicking,
        onOpen: (item) => router.push(sizeRangeRoute(item.id)),
        onEdit: openForm,
        onDuplicate: (item) => {
          sizeChartActions.duplicateRange(item.id);
          toast.success(`"${item.name}" duplicated`);
        },
        onDelete: setDeleting,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const deletingUsage = deleting ? usage(deleting) : 0;

  return (
    <div>
      <SizeRangesTable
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
        createTitle="Add New Size Range"
        setIsModalOpen={() => openForm()}
      />

      <FormProvider {...methods}>
        <SizeRangeFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          onSubmit={onSubmit}
          onCancel={closeForm}
          sizeOptions={sizeOptions}
        />
      </FormProvider>

      <SelectSizesModal
        dimension={picking ? "Size" : undefined}
        sizes={sizeMaster}
        selected={picking?.selection.Size ?? []}
        onSave={savePicked}
        onClose={() => setPicking(undefined)}
      />

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title={`Delete size range "${deleting?.name ?? ""}"?`}
        description={
          deletingUsage
            ? `${deletingUsage} size chart template(s) use this range and will lose their size columns.`
            : "This size range and its grading values will be removed."
        }
      />
    </div>
  );
}
