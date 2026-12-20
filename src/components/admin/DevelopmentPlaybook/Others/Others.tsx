"use client";

import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { IOtherOption } from "@/src/types/playbook";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { playbookActions, usePlaybookStore } from "../hooks/usePlaybookStore";
import OtherOptionFormModal from "./OtherOptionFormModal";
import OthersTable from "./OthersTable";
import { MAX_OPTION_IMAGES, OtherOptionFormType, otherOptionSchema } from "./Schema";
import { GetOtherOptionColumns } from "./TableColumns/OtherOptionColumns";
import { OtherOptionCommentState, OtherOptionFormState, OtherOptionPreviewState } from "./types";
import {
  isDuplicateOption,
  searchOptions,
  toFormValues,
  toOptionPayload,
  typesOf,
} from "./utils/otherOptionFormData";
import { readOptionImages } from "./utils/otherOptionImages";

/**
 * Development Playbook → Others: custom option lists, e.g. Fit → Slim,
 * Regular, Relax — created here, picked later in the matching field.
 */
export default function OthersPage() {
  const { options } = usePlaybookStore();
  const [formState, setFormState] = useState<OtherOptionFormState>({ open: false });
  const [deleting, setDeleting] = useState<IOtherOption>();
  const [preview, setPreview] = useState<OtherOptionPreviewState>();
  const [commenting, setCommenting] = useState<OtherOptionCommentState>();
  const [search, setSearch] = useState("");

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

  /** Pictures dropped straight on a row's Image cell. */
  const addImages = async (item: IOtherOption, files: File[]) => {
    const current = item.images ?? [];
    const room = MAX_OPTION_IMAGES - current.length;
    if (room <= 0) {
      toast.error(`At most ${MAX_OPTION_IMAGES} pictures`);
      return;
    }
    const { images, errors } = await readOptionImages(files.slice(0, room));
    errors.forEach((e) => toast.error(e));
    if (!images.length) return;
    playbookActions.updateOption(item.id, { images: [...current, ...images] });
    toast.success(`${images.length} picture(s) added to "${item.name}"`);
  };

  const allColumns = GetOtherOptionColumns({
    onEdit: openForm,
    onDelete: setDeleting,
    onOpenImage: (item, index) => setPreview({ id: item.id, index }),
    onAddImages: (item, files) => void addImages(item, files),
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("playbook-others", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));

  const rows = useMemo(() => searchOptions(options, search), [options, search]);
  const previewed = options.find((o) => o.id === preview?.id);
  const commented = options.find((o) => o.id === commenting?.id);

  return (
    <div>
      <OthersTable
        columns={columns}
        rows={rows}
        search={search}
        onSearch={setSearch}
        columnOrder={layout.order}
        columnLabels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
        onColumnOrder={layout.setOrder}
        onColumnReset={layout.reset}
        onCreate={() => openForm()}
        onMove={playbookActions.moveOptions}
        onColumnMove={layout.move}
        onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
        onResetComment={(row, column) => playbookActions.setOptionComment(row.id, column.key, null)}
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

      <ImagePreviewModal
        open={!!previewed?.images?.length}
        images={(previewed?.images ?? []).map((url, i) => ({ id: String(i), url }))}
        initialIndex={preview?.index ?? 0}
        title={previewed ? `${previewed.type} · ${previewed.name}` : undefined}
        alt={previewed?.name}
        size="large"
        onClose={() => setPreview(undefined)}
      />

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            playbookActions.setOptionComment(
              commented.id,
              commenting.key,
              commentText(c.html) || c.color ? c : null
            );
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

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
