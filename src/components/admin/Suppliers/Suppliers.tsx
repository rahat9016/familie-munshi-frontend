"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import CommentGrid, { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import TableTopBarHeader from "@/src/components/shared/TableTopBarHeader";
import { Button } from "@/src/components/ui/button";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { ISupplier } from "@/src/types/supplier";
import { yupResolver } from "@hookform/resolvers/yup";
import { Factory, Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import FactoryFormModal from "./FactoryFormModal";
import { supplierActions, useSupplierList } from "./hooks/useSupplierList";
import { FactoryFormType, factorySchema } from "./Schema";
import { GetSupplierColumns } from "./TableColumns/SupplierColumns";
import { FactoryFormState } from "./types";
import { isDuplicateName, supplierRoute, toFormValues, toSupplierPatch } from "./utils/supplierFormData";

/** Product Development → Supplier: factories that supply materials and garments. */
export default function SuppliersPage() {
  const router = useRouter();
  const suppliers = useSupplierList();
  const { firstName, lastName } = useAppSelector((s) => s.auth.userInformation);
  const [search, setSearch] = useState("");
  const [formState, setFormState] = useState<FactoryFormState>({ open: false });
  const [deleting, setDeleting] = useState<ISupplier>();
  const [commenting, setCommenting] = useState<{ row: ISupplier; column: CommentGridColumn<ISupplier> }>();

  const methods = useForm<FactoryFormType>({ resolver: yupResolver(factorySchema), defaultValues: toFormValues() });

  const openForm = (item?: ISupplier) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };

  const onSubmit = (d: FactoryFormType) => {
    const editing = formState.item;
    if (isDuplicateName(suppliers, d.name, editing?.id)) {
      methods.setError("name", { message: `"${d.name.trim()}" already exists` });
      return;
    }
    if (editing) {
      supplierActions.update(editing.id, toSupplierPatch(d));
      toast.success(`"${d.name.trim()}" updated`);
      setFormState({ open: false });
      return;
    }
    const created = supplierActions.create(
      { name: d.name.trim(), email: d.email.trim() },
      [firstName, lastName].filter(Boolean).join(" ") || "Super Admin"
    );
    toast.success(`Factory "${created.name}" created`);
    setFormState({ open: false });
    router.push(supplierRoute(created.id));
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter(
      (s) =>
        !q ||
        `${s.name} ${s.code} ${s.email} ${s.address} ${s.country} ${s.typeOfProduct} ${s.portOfOrigin}`
          .toLowerCase()
          .includes(q)
    );
  }, [suppliers, search]);

  const move = (ids: string[], targetId: string, after: boolean) => {
    const moving = suppliers.filter((s) => ids.includes(s.id));
    const rest = suppliers.filter((s) => !ids.includes(s.id));
    const at = rest.findIndex((s) => s.id === targetId) + (after ? 1 : 0);
    supplierActions.reorder([...rest.slice(0, at), ...moving, ...rest.slice(at)].map((s) => s.id));
  };

  const allColumns = GetSupplierColumns({
    onView: (s) => router.push(supplierRoute(s.id)),
    onEdit: openForm,
    onDelete: setDeleting,
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("suppliers", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 rounded-lg border border-light-dark bg-white px-5 py-4 lg:flex-row lg:items-center">
        <TableTopBarHeader title="Supplier" icon={<Factory />} />
        <Button onClick={() => openForm()} className="h-11 gap-1.5 rounded-lg bg-primary px-6! text-white hover:bg-primary/90 lg:ml-auto">
          <Plus className="size-4" /> New Factory
        </Button>
      </div>

      <div className="overflow-clip rounded-lg border border-light-dark bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-light-dark p-4">
          <label className="flex h-11 w-full items-center gap-2 rounded-md border border-light-dark px-3 lg:w-[26rem]">
            <Search className="size-4 text-[#BDBDBD]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search factory, ID, country…"
              className="h-full flex-1 bg-transparent text-sm outline-none placeholder:text-[#BDBDBD]"
            />
          </label>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-secondary-gary sm:block">
              {rows.length} of {suppliers.length} factories
            </span>
            <RearrangeMenu
              order={layout.order}
              labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
              onChange={layout.setOrder}
              onReset={layout.reset}
            />
          </div>
        </div>
        <CommentGrid
          columns={columns}
          rows={rows}
          emptyMessage="No factories found"
          onMove={search ? undefined : move}
          onColumnMove={layout.move}
          onEditComment={(row, column) => setCommenting({ row, column })}
          onResetComment={(row, column) => supplierActions.setComment(row.id, column.key, null)}
        />
      </div>

      <FormProvider {...methods}>
        <FactoryFormModal isOpen={formState.open} isEdit={!!formState.item} onSubmit={onSubmit} onCancel={() => setFormState({ open: false })} />
      </FormProvider>

      {commenting && (
        <CommentModal
          key={`${commenting.row.id}-${commenting.column.key}`}
          context={`${commenting.column.header} · ${commenting.row.name}`}
          initial={commenting.row.cellComments?.[commenting.column.key]}
          onSave={(c) => {
            supplierActions.setComment(commenting.row.id, commenting.column.key, commentText(c.html) || c.color ? c : null);
            toast.success("Comment saved");
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) {
            supplierActions.remove(deleting.id);
            toast.info(`"${deleting.name}" deleted`);
          }
          setDeleting(undefined);
        }}
        title={`Delete ${deleting?.name ?? "factory"}?`}
        description="The factory and its documents will be removed. Materials keep the name as text."
      />
    </div>
  );
}
