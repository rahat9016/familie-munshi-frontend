"use client";

import MilestoneDateField from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/Form/MilestoneDateField";
import { MilestoneFormType } from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/Schema";
import MilestoneHeaderRow from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/Form/MilestoneHeaderRow";
import {
  MILESTONE_COLUMNS,
  MILESTONE_HALF,
  MILESTONE_HALVES,
} from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/utils/milestoneFormData";
import { useMilestoneColumnWidths } from "@/src/components/admin/DevelopmentPlaybook/hooks/useMilestoneColumnWidths";
import { durationLabel, totalDuration } from "@/src/components/admin/DevelopmentPlaybook/utils/playbookUtils";
import { Button } from "@/src/components/ui/button";
import { MILESTONE_KEYS, MilestoneDates } from "@/src/types/playbook";
import { cn } from "@/src/lib/utils";
import { CalendarRange, CheckCircle2, RotateCcw } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { StyleScheduleFormProps } from "../../types";
import { shortDate } from "../../utils/styleSchedule";

const nextOf = (index: number) => MILESTONE_KEYS[index + 1];

/** Milestone dates of one style; changed ones show the playbook date below. */
export default function StyleScheduleForm({ schedule, readOnly, canApprove, approved, onSubmit, onApprove, onCancel }: StyleScheduleFormProps) {
  const methods = useFormContext<MilestoneFormType>();
  const dates = useWatch({ control: methods.control, name: "dates" }) as MilestoneDates;
  const widths = useMilestoneColumnWidths();
  const changed = MILESTONE_KEYS.filter((k) => (dates[k] ?? "") !== (schedule.dates[k] ?? ""));

  const usePlaybookDates = () =>
    MILESTONE_KEYS.forEach((k) => methods.setValue(`dates.${k}`, schedule.dates[k] ?? "", { shouldDirty: true, shouldValidate: true }));

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-light-dark px-6 py-1.5">
        <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <CalendarRange className="size-3.5" />
          Total Duration {durationLabel(totalDuration(dates))}
        </span>
        <span className="text-xs text-secondary-gary">
          {changed.length ? `${changed.length} date${changed.length === 1 ? "" : "s"} changed for this style` : "Same dates as the Development Playbook"}
        </span>
      </div>

      {/* A disabled fieldset turns every date box read-only at once. */}
      <fieldset disabled={readOnly} className={`${MILESTONE_HALVES} px-6 pb-2 pt-1`} style={widths.style}>
        {MILESTONE_COLUMNS.map((column, c) => (
          <div key={c} className={MILESTONE_HALF}>
            <MilestoneHeaderRow />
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
        {canApprove && (
          <Button
            type="button"
            onClick={onApprove}
            aria-pressed={approved}
            title={approved ? "Approved — click to change the dates again" : "Approve: lock these dates"}
            className={cn(
              "h-10 gap-2 border shadow-none",
              approved
                ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                : "border-emerald-600 bg-white text-emerald-700 hover:bg-emerald-50"
            )}
          >
            <CheckCircle2 className="size-4" /> {approved ? "Approved" : "Approve"}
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
