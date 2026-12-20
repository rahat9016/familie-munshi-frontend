"use client";

import MilestoneDateField from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/Form/MilestoneDateField";
import { MilestoneFormType } from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/Schema";
import { MILESTONE_COLUMNS } from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/utils/milestoneFormData";
import { durationLabel, totalDuration } from "@/src/components/admin/DevelopmentPlaybook/utils/playbookUtils";
import { Button } from "@/src/components/ui/button";
import { MILESTONE_KEYS, MilestoneDates } from "@/src/types/playbook";
import { CalendarRange, RotateCcw } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { StyleScheduleFormProps } from "../../types";
import { shortDate } from "../../utils/styleSchedule";

const nextOf = (index: number) => MILESTONE_KEYS[index + 1];

/** Milestone dates of one style; changed ones show the playbook date below. */
export default function StyleScheduleForm({ schedule, readOnly, onSubmit, onCancel }: StyleScheduleFormProps) {
  const methods = useFormContext<MilestoneFormType>();
  const dates = useWatch({ control: methods.control, name: "dates" }) as MilestoneDates;
  const changed = MILESTONE_KEYS.filter((k) => (dates[k] ?? "") !== (schedule.dates[k] ?? ""));

  const usePlaybookDates = () =>
    MILESTONE_KEYS.forEach((k) => methods.setValue(`dates.${k}`, schedule.dates[k] ?? "", { shouldDirty: true, shouldValidate: true }));

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-light-dark px-6 py-2.5">
        <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <CalendarRange className="size-3.5" />
          Total Duration {durationLabel(totalDuration(dates))}
        </span>
        <span className="text-xs text-secondary-gary">
          {changed.length ? `${changed.length} date${changed.length === 1 ? "" : "s"} changed for this style` : "Same dates as the Development Playbook"}
        </span>
      </div>

      {/* A disabled fieldset turns every date box read-only at once. */}
      <fieldset disabled={readOnly} className="grid min-h-0 flex-1 gap-x-8 overflow-y-auto px-6 py-2 xl:grid-cols-2">
        {MILESTONE_COLUMNS.map((column, c) => (
          <div key={c}>
            <div className="grid grid-cols-[minmax(0,1fr)_9.5rem_5.5rem] gap-2 border-b border-light-dark py-2 text-xs font-medium uppercase tracking-wide text-secondary-gary">
              <span>Milestone</span>
              <span>Date</span>
              <span className="text-right">Duration</span>
            </div>
            {column.map((key) => (
              <MilestoneDateField
                key={key}
                milestone={key}
                next={nextOf(MILESTONE_KEYS.indexOf(key))}
                note={changed.includes(key) ? `Playbook: ${shortDate(schedule.dates[key])}` : undefined}
              />
            ))}
          </div>
        ))}
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-light-dark px-6 py-3">
        {!readOnly && (
          <Button
            type="button"
            onClick={usePlaybookDates}
            disabled={!changed.length}
            className="mr-auto h-10 gap-2 border border-light-dark bg-white text-secondary shadow-none hover:bg-light"
          >
            <RotateCcw className="size-4" /> Use playbook dates
          </Button>
        )}
        <Button type="button" onClick={onCancel} className="h-10 border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent">
          {readOnly ? "Close" : "Cancel"}
        </Button>
        {!readOnly && (
          <Button type="submit" className="h-10 bg-primary px-6 text-white hover:bg-primary/90">
            Save for this style
          </Button>
        )}
      </div>
    </form>
  );
}
