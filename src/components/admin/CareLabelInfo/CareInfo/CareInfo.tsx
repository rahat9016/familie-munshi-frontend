"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { CARE_TYPES, careLabelLanguages, ICareLabel, isExtraCareLanguage } from "@/src/types/careLabel";
import { yupResolver } from "@hookform/resolvers/yup";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import SectionCard from "../../StyleWorkspace/shared/SectionCard";
import { careLabelActions, useCareLabelStore, useCareLanguages } from "../hooks/useCareLabelStore";
import CareInfoFormModal from "./CareInfoFormModal";
import { CareInfoFormType, careInfoSchema } from "./Schema";
import { GetCareInfoColumns } from "./TableColumns/CareInfoColumns";
import { CareInfoCommentState, CareInfoFormState } from "./types";
import { toCareLabel, toFormValues } from "./utils/careInfoFormData";

/** Care Label Info → Care Info: the care label catalog grouped by type (PDF p.59). */
export default function CareInfoPage() {
  const { labels } = useCareLabelStore();
  const languages = useCareLanguages();
  const [formState, setFormState] = useState<CareInfoFormState>({ open: false });
  const [deleting, setDeleting] = useState<ICareLabel>();
  const [commenting, setCommenting] = useState<CareInfoCommentState>();
  const [search, setSearch] = useState("");
  const methods = useForm<CareInfoFormType>({ resolver: yupResolver(careInfoSchema), defaultValues: toFormValues() });

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return labels;
    return labels.filter((l) =>
      `${l.name} ${l.german} ${l.english} ${l.code} ${Object.values(l.translations ?? {}).join(" ")}`.toLowerCase().includes(q)
    );
  }, [labels, search]);

  // German + English always; other languages once any label uses them (chip order).
  const extraLanguages = useMemo(() => {
    const used = labels.flatMap((l) => careLabelLanguages(l)).filter(isExtraCareLanguage);
    return [...new Set([...languages.filter((l) => used.includes(l)), ...used])].filter(isExtraCareLanguage);
  }, [labels, languages]);

  const openForm = (item?: ICareLabel) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };

  const onSubmit = (d: CareInfoFormType) => {
    const data = toCareLabel(d);
    if (formState.item) {
      careLabelActions.updateLabel(formState.item.id, data);
      toast.success(`"${data.name}" updated`);
    } else {
      careLabelActions.addLabel(data);
      toast.success(`"${data.name}" added to ${data.careType}`);
    }
    setFormState({ open: false });
  };

  const allColumns = GetCareInfoColumns({
    extraLanguages,
    onChange: (l, patch) => careLabelActions.updateLabel(l.id, patch),
    onEdit: openForm,
    onDelete: setDeleting,
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("care-info", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));
  const commented = labels.find((l) => l.id === commenting?.id);

  return (
    <SectionCard
      title="Select Care Labels"
      actions={
        <>
          <label className="flex h-11 items-center gap-2 rounded-md border border-light-dark px-2">
            <Search className="size-4 text-secondary-gary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              aria-label="Search care labels"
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
            onClick={() => openForm()}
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
        groups={CARE_TYPES.map((type) => ({ key: type, label: type }))}
        groupOf={(l) => l.careType}
        showCount
        onMove={search ? undefined : careLabelActions.moveLabels}
        onColumnMove={layout.move}
        onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
        onResetComment={(row, column) => careLabelActions.setLabelComment(row.id, column.key, null)}
      />

      <FormProvider {...methods}>
        <CareInfoFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          languages={languages}
          onAddLanguage={careLabelActions.addLanguage}
          onSubmit={onSubmit}
          onCancel={() => setFormState({ open: false })}
        />
      </FormProvider>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            careLabelActions.setLabelComment(commented.id, commenting.key, commentText(c.html) || c.color ? c : null);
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
            careLabelActions.deleteLabel(deleting.id);
            toast.info(`"${deleting.name}" deleted`);
          }
          setDeleting(undefined);
        }}
        title={`Delete "${deleting?.name ?? ""}"?`}
        description="BOMs that use this care label will no longer show it."
      />
    </SectionCard>
  );
}
