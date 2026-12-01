"use client";

import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { MILESTONE_KEYS, MilestoneDates } from "@/src/types/playbook";
import { CalendarRange, Factory } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import {
  durationLabel,
  productionDuration,
  totalDuration,
} from "../../../utils/playbookUtils";
import { COLLECTION_TYPE_OPTIONS } from "../../utils/timeScheduleFormData";
import { MilestoneFormType } from "../Schema";
import { MilestoneFormProps } from "../types";
import { MILESTONE_COLUMNS, QUARTER_OPTIONS } from "../utils/milestoneFormData";
import MilestoneDateField from "./MilestoneDateField";

const nextOf = (index: number) => MILESTONE_KEYS[index + 1];

export default function MilestoneForm({
  onSubmit,
  onReset,
  isPending = false,
}: MilestoneFormProps) {
  const methods = useFormContext<MilestoneFormType>();
  const dates = useWatch({ control: methods.control, name: "dates" }) as MilestoneDates;
  const { isDirty } = methods.formState;

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
      <section className="rounded-lg border border-light-dark bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-5 py-3">
          <div>
            <h2 className="text-base font-semibold text-secondary">
              Milestones &amp; Durations
            </h2>
            <p className="text-xs text-secondary-gary">
              Fix the dates once — every style of this month follows them.
              Duration = days until the next milestone.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <CalendarRange className="size-3.5" />
              Total Duration {durationLabel(totalDuration(dates))}
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-light px-3 py-1 text-xs font-semibold text-secondary">
              <Factory className="size-3.5" />
              Production Duration {durationLabel(productionDuration(dates))}
            </span>
          </div>
        </header>

        <div className="grid gap-x-8 px-5 py-2 xl:grid-cols-2">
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
                />
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-light-dark bg-white px-5 py-4">
        <h2 className="mb-3 text-base font-semibold text-secondary">
          Sample Request Defaults
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <InputLabel label="Collection Type" required className="text-sm" />
            <ControlledSelectField
              name="collectionType"
              options={COLLECTION_TYPE_OPTIONS}
              placeholder="Select collection type"
              className="bg-light"
            />
          </div>
          <div>
            <InputLabel label="Quarter" className="text-sm" />
            <ControlledSelectField
              name="quarter"
              options={QUARTER_OPTIONS}
              placeholder="Select quarter"
              className="bg-light"
            />
          </div>
          <div className="md:col-span-2">
            <InputLabel label="Description" className="text-sm" />
            <ControlledTextareaField
              name="description"
              placeholder="Notes for this time schedule"
              className="h-24"
            />
          </div>
        </div>
      </section>

      <div className="sticky bottom-0 flex items-center justify-end gap-3 rounded-lg border border-light-dark bg-white/95 px-5 py-3 backdrop-blur">
        {isDirty && (
          <span className="mr-auto text-xs text-secondary-gary">Unsaved changes</span>
        )}
        <Button
          type="button"
          onClick={onReset}
          disabled={!isDirty || isPending}
          className="cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
        >
          Discard
        </Button>
        <SubmitButton label="Save" isLoading={isPending} />
      </div>
    </form>
  );
}
