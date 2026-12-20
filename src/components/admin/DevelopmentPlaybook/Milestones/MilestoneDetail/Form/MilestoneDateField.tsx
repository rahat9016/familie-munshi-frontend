"use client";

import { cn } from "@/src/lib/utils";
import { MILESTONE_LABELS } from "@/src/types/playbook";
import { useFormContext, useWatch } from "react-hook-form";
import { daysBetween, plusDays } from "../../../utils/playbookUtils";
import { MilestoneFormType } from "../Schema";
import { MilestoneDateFieldProps } from "../types";
import { MILESTONE_ROW_GRID } from "../utils/milestoneFormData";

const INPUT =
  "h-9 rounded-md border bg-white px-2 text-sm text-secondary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-light disabled:text-secondary-gary";

/**
 * One milestone: fixed date + duration (days until the next milestone).
 * Typing a duration moves the next milestone's date.
 */
export default function MilestoneDateField({
  milestone,
  next,
  note,
}: MilestoneDateFieldProps) {
  const { register, setValue, control, formState } =
    useFormContext<MilestoneFormType>();
  const date = useWatch({ control, name: `dates.${milestone}` });
  const nextDate = useWatch({
    control,
    name: `dates.${next ?? milestone}`,
  });
  const error = formState.errors.dates?.[milestone]?.message;
  const duration = next ? daysBetween(date, nextDate) : null;
  const label = MILESTONE_LABELS[milestone];

  const onDurationChange = (raw: string) => {
    if (!next || !date || raw.trim() === "" || raw === "-") return;
    const days = Number(raw);
    if (!Number.isInteger(days)) return;
    setValue(`dates.${next}`, plusDays(date, days), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <div className={cn(MILESTONE_ROW_GRID, "items-start border-b border-light-dark/60 py-2 last:border-b-0")}>
      <label
        htmlFor={`milestone-${milestone}`}
        className="pt-2 text-sm font-semibold text-secondary"
      >
        {label}
        {note && (
          <span className="mt-0.5 block text-xs font-normal text-amber-700">
            {note}
          </span>
        )}
      </label>
      <div>
        <input
          id={`milestone-${milestone}`}
          type="date"
          {...register(`dates.${milestone}`)}
          className={cn(INPUT, "w-full", error ? "border-rose-500" : "border-light-dark")}
        />
        {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
      </div>
      {next ? (
        <div className="relative">
          <input
            // Remount when the computed value changes from a date edit.
            key={`${date}|${nextDate}`}
            type="number"
            inputMode="numeric"
            aria-label={`${label} duration in days`}
            defaultValue={duration ?? ""}
            disabled={!date}
            placeholder="—"
            onBlur={(e) => onDurationChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
            className={cn(INPUT, "w-full border-light-dark pr-9 text-right")}
          />
          <span className="pointer-events-none absolute right-2 top-2 text-xs text-secondary-gary">
            days
          </span>
        </div>
      ) : (
        <span />
      )}
    </div>
  );
}
