"use client";

import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { ITimeSchedule } from "@/src/types/playbook";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { playbookActions, usePlaybookStore } from "../hooks/usePlaybookStore";
import { scheduleRoute } from "../utils/playbookUtils";
import MilestonesTable from "./MilestonesTable";
import { TimeScheduleFormType, timeScheduleSchema } from "./Schema";
import { GetTimeScheduleColumns } from "./TableColumns/TimeScheduleColumns";
import TimeScheduleFormModal from "./TimeScheduleFormModal";
import { TimeScheduleCommentState, TimeScheduleFormState } from "./types";
import {
  isDuplicateSchedule,
  searchSchedules,
  toFormValues,
  toNewSchedule,
} from "./utils/timeScheduleFormData";

/**
 * Development Playbook → Milestones: one time schedule per delivery month.
 * Every style of that month follows the schedule's fixed dates.
 */
export default function MilestonesPage() {
  const router = useRouter();
  const { schedules } = usePlaybookStore();
  const [formState, setFormState] = useState<TimeScheduleFormState>({ open: false });
  const [deleting, setDeleting] = useState<ITimeSchedule>();
  const [search, setSearch] = useState("");
  const [commenting, setCommenting] = useState<TimeScheduleCommentState>();

  const methods = useForm<TimeScheduleFormType>({
    resolver: yupResolver(timeScheduleSchema),
    defaultValues: toFormValues(),
  });

  const openForm = (item?: ITimeSchedule) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const onSubmit = (data: TimeScheduleFormType) => {
    const editing = formState.item;
    if (isDuplicateSchedule(schedules, data.name, editing?.id)) {
      methods.setError("name", { message: `"${data.name.trim()}" already exists` });
      return;
    }
    if (editing) {
      const { name, collectionType } = toNewSchedule(data);
      playbookActions.updateSchedule(editing.id, { name, collectionType });
      toast.success(`Time schedule "${name}" updated`);
      closeForm();
      return;
    }
    const created = playbookActions.addSchedule(toNewSchedule(data));
    toast.success(`Time schedule "${created.name}" created — fix its dates now`);
    closeForm();
    router.push(scheduleRoute(created.id));
  };

  const confirmDelete = () => {
    if (!deleting) return;
    playbookActions.deleteSchedule(deleting.id);
    toast.success(`Time schedule "${deleting.name}" deleted`);
    setDeleting(undefined);
  };

  const allColumns = GetTimeScheduleColumns({
    onOpen: (item) => router.push(scheduleRoute(item.id)),
    onEdit: openForm,
    onDelete: setDeleting,
    onDescriptionChange: (item, description) =>
      playbookActions.updateSchedule(item.id, { description }),
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("playbook-milestones", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));

  const rows = useMemo(() => searchSchedules(schedules, search), [schedules, search]);
  const commented = schedules.find((s) => s.id === commenting?.id);

  return (
    <div>
      <MilestonesTable
        columns={columns}
        rows={rows}
        search={search}
        onSearch={setSearch}
        columnOrder={layout.order}
        columnLabels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
        onColumnOrder={layout.setOrder}
        onColumnReset={layout.reset}
        createLabel="Create Time Schedule"
        onCreate={() => openForm()}
        onMove={playbookActions.moveSchedules}
        onColumnMove={layout.move}
        onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
        onResetComment={(row, column) => playbookActions.setScheduleComment(row.id, column.key, null)}
      />

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            playbookActions.setScheduleComment(
              commented.id,
              commenting.key,
              commentText(c.html) || c.color ? c : null
            );
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <FormProvider {...methods}>
        <TimeScheduleFormModal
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
        title={`Delete time schedule "${deleting?.name ?? ""}"?`}
        description="The schedule and all of its milestone dates will be removed."
      />
    </div>
  );
}
