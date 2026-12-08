"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { IMaterialSize } from "@/src/types/material";
import { yupResolver } from "@hookform/resolvers/yup";
import { Plus, Ruler } from "lucide-react";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import MaterialSizeFormModal from "./MaterialSizeFormModal";
import MaterialSizesTable from "./MaterialSizesTable";
import { MaterialSizeFormType, materialSizeSchema } from "./Schema";
import { GetMaterialSizeColumns } from "./TableColumns/MaterialSizeColumns";
import { MaterialSizeFormState, MaterialSizesProps } from "./types";
import {
  isDuplicateSize,
  sortSizes,
  toFormValues,
  toMaterialSize,
} from "./utils/materialSizeFormData";

/** Material detail → Sizes: sizes this material is available in. */
export default function MaterialSizesPage({ items, onChange }: MaterialSizesProps) {
  const [formState, setFormState] = useState<MaterialSizeFormState>({
    open: false,
  });
  const [deleting, setDeleting] = useState<IMaterialSize>();

  const methods = useForm<MaterialSizeFormType>({
    resolver: yupResolver(materialSizeSchema),
    defaultValues: toFormValues(undefined, items),
  });

  const openForm = (item?: IMaterialSize) => {
    methods.reset(toFormValues(item, items));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const onSubmit = (data: MaterialSizeFormType) => {
    const editing = formState.item;
    if (isDuplicateSize(items, data.size, editing?.id)) {
      methods.setError("size", { message: `"${data.size.trim()}" already exists` });
      return;
    }
    const record = toMaterialSize(data, editing);
    onChange(
      editing
        ? items.map((s) => (s.id === editing.id ? record : s))
        : [...items, record]
    );
    toast.success(`Size "${record.size}" ${editing ? "updated" : "added"}`);
    closeForm();
  };

  const confirmDelete = () => {
    if (!deleting) return;
    onChange(items.filter((s) => s.id !== deleting.id));
    toast.success(`Size "${deleting.size}" deleted`);
    setDeleting(undefined);
  };

  const sorted = useMemo(() => sortSizes(items), [items]);
  const columns = GetMaterialSizeColumns({
    onEdit: openForm,
    onDelete: setDeleting,
  });

  return (
    <section className="overflow-hidden rounded-lg border border-light-dark bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark bg-light px-4 py-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-secondary-dark">
          <Ruler className="size-4 text-primary" />
          Sizes
          <span className="rounded-full border border-light-dark bg-white px-2 py-0.5 text-xs font-medium text-secondary-gary">
            {items.length}
          </span>
        </h3>
        <Button
          type="button"
          onClick={() => openForm()}
          className="h-9 gap-1.5 bg-primary px-3 text-white hover:bg-primary/90"
        >
          <Plus className="size-4" /> New Size
        </Button>
      </header>

      <MaterialSizesTable columns={columns} data={sorted} />

      <FormProvider {...methods}>
        <MaterialSizeFormModal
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
        title={`Delete size "${deleting?.size ?? ""}"?`}
        description="The size will be removed from this material."
      />
    </section>
  );
}
