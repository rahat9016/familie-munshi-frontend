"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { ISize } from "@/src/types/sizeChart";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import {
  sizeChartActions,
  useSizeChartStore,
} from "../hooks/useSizeChartStore";
import GridToolbar from "../shared/GridToolbar";
import SizeChartGrid, { useGridColumns } from "../shared/SizeChartGrid";
import { SizeFormType, sizeSchema } from "./Schema";
import SizeFormModal from "./SizeFormModal";
import { GetSizeColumns } from "./TableColumns/SizeColumns";
import { SizeFormState } from "./types";
import {
  isDuplicateSize,
  searchSizes,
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

  const filtered = useMemo(() => searchSizes(sizes, search), [sizes, search]);

  const { columns, labels, layout } = useGridColumns(
    "size-chart-sizes",
    GetSizeColumns({
      onEdit: openForm,
      onDelete: setDeleting,
      onTogglePriceTag: (item, checked) =>
        sizeChartActions.updateSize(item.id, { priceTag: checked }),
    })
  );

  const deletingUsage = deleting ? usedIn(deleting) : [];

  return (
    <div className="w-full">
      <GridToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search size or size type..."
        searchLabel="Search sizes"
        order={layout.order}
        labels={labels}
        onOrderChange={layout.setOrder}
        onOrderReset={layout.reset}
        createLabel="Add New Size"
        onCreate={() => openForm()}
      />
      <SizeChartGrid
        list="sizes"
        columns={columns}
        rows={filtered}
        onColumnMove={layout.move}
        rowLabel={(s) => `Size ${s.name}`}
        emptyMessage="No sizes found"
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
