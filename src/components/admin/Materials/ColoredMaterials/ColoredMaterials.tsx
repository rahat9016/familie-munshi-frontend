"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { IColoredMaterial } from "@/src/types/material";
import { yupResolver } from "@hookform/resolvers/yup";
import { Palette, Plus } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import ColoredMaterialFormModal from "./ColoredMaterialFormModal";
import ColoredMaterialsTable from "./ColoredMaterialsTable";
import { ColoredMaterialFormType, coloredMaterialSchema } from "./Schema";
import { GetColoredMaterialColumns } from "./TableColumns/ColoredMaterialColumns";
import { ColoredMaterialFormState, ColoredMaterialsProps } from "./types";
import {
  isDuplicateName,
  toColoredMaterial,
  toDuplicate,
  toFormValues,
} from "./utils/coloredMaterialFormData";

/** Material detail → Colored Materials: colour versions of this material. */
export default function ColoredMaterialsPage({ items, onChange }: ColoredMaterialsProps) {
  const [formState, setFormState] = useState<ColoredMaterialFormState>({
    open: false,
  });
  const [deleting, setDeleting] = useState<IColoredMaterial>();

  const methods = useForm<ColoredMaterialFormType>({
    resolver: yupResolver(coloredMaterialSchema),
    defaultValues: toFormValues(),
  });

  const openForm = (item?: IColoredMaterial) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const onSubmit = (data: ColoredMaterialFormType) => {
    const editing = formState.item;
    if (isDuplicateName(items, data.name, editing?.id)) {
      methods.setError("name", { message: `"${data.name.trim()}" already exists` });
      return;
    }
    const record = toColoredMaterial(data, editing);
    onChange(
      editing
        ? items.map((c) => (c.id === editing.id ? record : c))
        : [...items, record]
    );
    toast.success(`Colored material "${record.name}" ${editing ? "updated" : "added"}`);
    closeForm();
  };

  const confirmDelete = () => {
    if (!deleting) return;
    onChange(items.filter((c) => c.id !== deleting.id));
    toast.success(`Colored material "${deleting.name}" deleted`);
    setDeleting(undefined);
  };

  const columns = GetColoredMaterialColumns({
    onEdit: openForm,
    onDuplicate: (item) => {
      onChange([...items, toDuplicate(item, items)]);
      toast.success(`"${item.name}" duplicated`);
    },
    onDelete: setDeleting,
    onToggleActive: (item, active) =>
      onChange(items.map((c) => (c.id === item.id ? { ...c, active } : c))),
  });

  return (
    <section className="overflow-hidden rounded-lg border border-light-dark bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark bg-light px-4 py-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-secondary-dark">
          <Palette className="size-4 text-primary" />
          Colored Materials
          <span className="rounded-full border border-light-dark bg-white px-2 py-0.5 text-xs font-medium text-secondary-gary">
            {items.length}
          </span>
        </h3>
        <Button
          type="button"
          onClick={() => openForm()}
          className="h-9 gap-1.5 bg-primary px-3 text-white hover:bg-primary/90"
        >
          <Plus className="size-4" /> New Colored Material
        </Button>
      </header>

      <ColoredMaterialsTable columns={columns} data={items} />

      <FormProvider {...methods}>
        <ColoredMaterialFormModal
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
        title={`Delete colored material "${deleting?.name ?? ""}"?`}
        description="This colour version will be removed from the material."
      />
    </section>
  );
}
