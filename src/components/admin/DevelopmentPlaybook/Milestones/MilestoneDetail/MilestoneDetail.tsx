"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { playbookActions, usePlaybookStore } from "../../hooks/usePlaybookStore";
import { PLAYBOOK_ROUTE } from "../../utils/playbookUtils";
import MilestoneForm from "./Form/MilestoneForm";
import { MilestoneFormType, milestoneSchema } from "./Schema";
import { toFormValues, toSchedulePatch } from "./utils/milestoneFormData";

/** One time schedule: fixed milestone dates + sample request defaults. */
export default function MilestoneDetailPage({ scheduleId }: { scheduleId: string }) {
  const { schedules } = usePlaybookStore();
  const schedule = schedules.find((s) => s.id === scheduleId);

  const methods = useForm<MilestoneFormType>({
    resolver: yupResolver(milestoneSchema),
    defaultValues: toFormValues(schedule),
  });

  // The store hydrates from localStorage after the first render.
  const scheduleKey = schedule ? `${schedule.id}:${JSON.stringify(schedule)}` : "";
  useEffect(() => {
    if (schedule && !methods.formState.isDirty) methods.reset(toFormValues(schedule));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scheduleKey]);

  if (!schedule) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-light-dark bg-white p-16 text-center">
        <SearchX className="size-10 text-secondary-gary" />
        <p className="text-secondary">Time schedule not found.</p>
        <Link href={PLAYBOOK_ROUTE} className="text-sm text-primary underline">
          Back to milestones
        </Link>
      </div>
    );
  }

  const onSubmit = (data: MilestoneFormType) => {
    playbookActions.updateSchedule(schedule.id, toSchedulePatch(data));
    methods.reset(data);
    toast.success(`"${schedule.name}" saved`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-lg border border-light-dark bg-white px-5 py-4">
        <Link
          href={PLAYBOOK_ROUTE}
          aria-label="Back to milestones"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-light-dark text-secondary-gary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-secondary-gary">
            Time Schedule · {schedule.collectionType}
          </p>
          <h1 className="truncate text-2xl font-semibold text-primary">
            {schedule.name}
          </h1>
        </div>
      </div>

      <FormProvider {...methods}>
        <MilestoneForm
          onSubmit={onSubmit}
          onReset={() => methods.reset(toFormValues(schedule))}
        />
      </FormProvider>
    </div>
  );
}
