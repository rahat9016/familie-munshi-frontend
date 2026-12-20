"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { IGeneralInfo } from "@/src/types/careLabel";
import { yupResolver } from "@hookform/resolvers/yup";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import SectionCard from "../../StyleWorkspace/shared/SectionCard";
import { careLabelActions, useCareLabelStore } from "../hooks/useCareLabelStore";
import GeneralInfoFormModal from "./GeneralInfoFormModal";
import { GeneralInfoFormType, generalInfoSchema } from "./Schema";
import { GetGeneralInfoColumns } from "./TableColumns/GeneralInfoColumns";
import { GeneralInfoCommentState } from "./types";
import { DEFAULT_INFO_TYPES, toFormValues, toGeneralInfo } from "./utils/generalInfoFormData";

/** Care Label Info → General Info: reusable label texts (origin, address …) (PDF p.59–60). */
export default function GeneralInfoPage() {
  const { general } = useCareLabelStore();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<IGeneralInfo>();
  const [commenting, setCommenting] = useState<GeneralInfoCommentState>();
  const methods = useForm<GeneralInfoFormType>({ resolver: yupResolver(generalInfoSchema), defaultValues: toFormValues() });
  const types = [...new Set([...DEFAULT_INFO_TYPES, ...general.map((g) => g.infoType)])];

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? general.filter((g) => `${g.name} ${g.infoType} ${g.code}`.toLowerCase().includes(q)) : general;
  }, [general, search]);

  const allColumns = GetGeneralInfoColumns({
    onRename: (g, name) => careLabelActions.updateGeneral(g.id, { name }),
    onDelete: setDeleting,
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("care-general-info", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));
  const commented = general.find((g) => g.id === commenting?.id);

  return (
    <SectionCard
      title="Select General Info"
      actions={
        <>
          <label className="flex h-11 items-center gap-2 rounded-md border border-light-dark px-2">
            <Search className="size-4 text-secondary-gary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              aria-label="Search general info"
              className="w-44 bg-transparent text-sm outline-none"
            />
          </label>
          <RearrangeMenu
            order={layout.order}
            labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
            onChange={layout.setOrder}
            onReset={layout.reset}
          />
          <button
            type="button"
            onClick={() => {
              methods.reset(toFormValues());
              setOpen(true);
            }}
            className="inline-flex h-11 items-center gap-1 rounded-md bg-primary px-3 text-sm font-semibold text-white hover:bg-primary/90"
          >
            <Plus className="size-4" /> Create New Info
          </button>
        </>
      }
    >
      <CommentGrid
        columns={columns}
        rows={rows}
        emptyMessage="No general info yet."
        showCount
        onMove={search ? undefined : careLabelActions.moveGeneral}
        onColumnMove={layout.move}
        onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
        onResetComment={(row, column) => careLabelActions.setGeneralComment(row.id, column.key, null)}
      />

      <FormProvider {...methods}>
        <GeneralInfoFormModal
          isOpen={open}
          typeSuggestions={types}
          onCancel={() => setOpen(false)}
          onSubmit={(d) => {
            careLabelActions.addGeneral(toGeneralInfo(d));
            toast.success("General info added");
            setOpen(false);
          }}
        />
      </FormProvider>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.code}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            careLabelActions.setGeneralComment(commented.id, commenting.key, commentText(c.html) || c.color ? c : null);
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) careLabelActions.deleteGeneral(deleting.id);
          setDeleting(undefined);
        }}
        title={`Delete general info ${deleting?.code ?? ""}?`}
        description="It will no longer be offered on care labels."
      />
    </SectionCard>
  );
}
