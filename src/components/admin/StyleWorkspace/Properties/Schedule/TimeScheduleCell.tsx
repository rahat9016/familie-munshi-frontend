"use client";

import { cn } from "@/src/lib/utils";
import { CalendarDays } from "lucide-react";
import OptionCell from "../Cells/OptionCell";
import { TimeScheduleCellProps } from "../types";

/**
 * Time Schedule box. Clicking the schedule opens it (dates can be changed
 * for this style); Transfer only decides whether another schedule can be picked.
 */
export default function TimeScheduleCell({ value, approved, options, canPick, hint, changedCount, onPick, onOpen }: TimeScheduleCellProps) {
  const openButton = value && (
    <button
      type="button"
      onClick={onOpen}
      title="Open this time schedule"
      aria-label={`Open time schedule ${value}`}
      className="relative flex w-8 shrink-0 items-center justify-center rounded text-secondary-gary transition-colors hover:bg-black/5 hover:text-primary"
    >
      <CalendarDays className="size-4" />
      {changedCount > 0 && <span title="Dates changed for this style" className="absolute right-1 top-1 size-1.5 rounded-full bg-amber-500" />}
    </button>
  );

  if (canPick)
    return (
      <div className="flex h-full items-stretch">
        <div className="min-w-0 flex-1">
          <OptionCell label="Time Schedule" value={value} options={options} clearable={false} emptyMessage="Add one in Development Playbook → Milestones." onChange={onPick} />
        </div>
        {openButton}
      </div>
    );

  return (
    <div className="flex h-full items-stretch">
      <button
        type="button"
        disabled={!value}
        onClick={onOpen}
        title={value ? "Open this time schedule" : hint}
        className={cn(
          "min-h-8 min-w-0 flex-1 rounded px-2 py-1.5 text-left text-xs transition-colors",
          value ? "cursor-pointer text-primary underline-offset-2 hover:bg-black/5 hover:underline" : "cursor-not-allowed text-secondary-gary/60"
        )}
      >
        {value || "–"}
        {changedCount > 0 && <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 no-underline">changed</span>}
        {approved && <span className="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 no-underline">approved</span>}
      </button>
      {openButton}
    </div>
  );
}
