"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { ITimeSchedule } from "@/src/types/playbook";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useClientPagination } from "../../Materials/hooks/useClientPagination";
import { playbookActions, usePlaybookStore } from "../hooks/usePlaybookStore";
import { scheduleRoute } from "../utils/playbookUtils";
import MilestonesTable from "./MilestonesTable";
import { TimeScheduleFormType, timeScheduleSchema } from "./Schema";
import { GetTimeScheduleColumns } from "./TableColumns/TimeScheduleColumns";
import TimeScheduleFormModal from "./TimeScheduleFormModal";
import {
  TimeScheduleFilterField,
  TimeScheduleFilters,
  TimeScheduleFormState,
} from "./types";
import {
  applyFilters,
  filterOptionsOf,
  isDuplicateSchedule,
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
  const [filters, setFilters] = useState<TimeScheduleFilters>({});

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

  const filtered = useMemo(
    () => applyFilters(schedules, filters, search),
    [schedules, filters, search]
  );
  const pagination = useClientPagination(filtered);

  const filterOptions = useMemo(
    () => ({
      name: filterOptionsOf(schedules, "name"),
      collectionType: filterOptionsOf(schedules, "collectionType"),
      totalDuration: filterOptionsOf(schedules, "totalDuration"),
    }),
    [schedules]
  );

  const columns = GetTimeScheduleColumns({
    onOpen: (item) => router.push(scheduleRoute(item.id)),
    onEdit: openForm,
    onDelete: setDeleting,
    onDescriptionChange: (item, description) =>
      playbookActions.updateSchedule(item.id, { description }),
    filters,
    filterOptions,
    onFilterChange: (field: TimeScheduleFilterField, value: string[]) => {
      setFilters((prev) => ({ ...prev, [field]: value }));
      pagination.resetPage();
    },
  });

  return (
    <div>
      <MilestonesTable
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
        createTitle="Create Time Schedule"
        setIsModalOpen={() => openForm()}
      />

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
