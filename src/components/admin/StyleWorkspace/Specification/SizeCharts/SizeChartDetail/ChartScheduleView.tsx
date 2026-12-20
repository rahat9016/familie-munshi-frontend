"use client";

import { MilestoneFormType } from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/Schema";
import { ArrowLeft } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import StyleScheduleForm from "../../../Properties/Schedule/Form/StyleScheduleForm";
import { styleScheduleValues } from "../../../Properties/utils/styleSchedule";
import { ChartScheduleViewProps } from "../types";

/**
 * The style's Time Schedule, opened from "Timeschedule Theme" in a size chart
 * (TDS). Read-only: dates are changed on the style's Properties page.
 */
export default function ChartScheduleView({ articleId, chartNumber, schedule, overrides, onBack }: ChartScheduleViewProps) {
  const methods = useForm<MilestoneFormType>({ defaultValues: styleScheduleValues(schedule, overrides) });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label={`Back to size chart ${chartNumber}`}
          title={`Back to ${chartNumber}`}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div>
          <h2 className="text-base font-semibold text-secondary">
            Time Schedule · <span className="text-primary">{schedule.name}</span>
          </h2>
          <p className="text-xs text-secondary-gary">
            Dates of style {articleId}. Change them on the style&apos;s Properties page.
          </p>
        </div>
      </div>

      <div className="flex flex-col overflow-hidden rounded-lg border border-light-dark bg-white">
        <FormProvider {...methods}>
          <StyleScheduleForm schedule={schedule} readOnly onSubmit={() => undefined} onCancel={onBack} />
        </FormProvider>
      </div>
    </div>
  );
}
