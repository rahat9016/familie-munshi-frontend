"use client";

import { MilestoneFormType } from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/Schema";
import { ITimeSchedule, MilestoneDates } from "@/src/types/playbook";
import { ArrowLeft } from "lucide-react";
import { FormProvider, useForm } from "react-hook-form";
import StyleScheduleForm from "../Properties/Schedule/Form/StyleScheduleForm";
import { styleScheduleValues } from "../Properties/utils/styleSchedule";

/**
 * The style's Time Schedule, opened from a size chart (TDS) or a supplier
 * request's Tech Pack. Read-only: dates are changed on the Properties page.
 */
export default function StyleScheduleView({
  articleId,
  schedule,
  overrides,
  backLabel,
  onBack,
}: {
  articleId: string;
  schedule: ITimeSchedule;
  /** Dates changed for this style on its Properties page. */
  overrides: Partial<MilestoneDates>;
  /** Where Back leads, e.g. "size chart 212632-01". */
  backLabel: string;
  onBack: () => void;
}) {
  const methods = useForm<MilestoneFormType>({ defaultValues: styleScheduleValues(schedule, overrides) });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label={`Back to ${backLabel}`}
          title={`Back to ${backLabel}`}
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
