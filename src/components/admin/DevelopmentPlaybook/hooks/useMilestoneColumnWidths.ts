"use client";

import { createLocalStore } from "@/src/utils/createLocalStore";
import { CSSProperties } from "react";

export type MilestoneWidthColumn = "date" | "duration";

/** Pixel widths of the Date / Duration columns, per browser. */
export const MILESTONE_WIDTH_DEFAULT: Record<MilestoneWidthColumn, number> = { date: 152, duration: 88 };
export const MILESTONE_WIDTH_LIMIT: Record<MilestoneWidthColumn, [number, number]> = {
  date: [120, 320],
  duration: [64, 200],
};

const store = createLocalStore("milestone-columns.width.v1", MILESTONE_WIDTH_DEFAULT);

export const clampWidth = (column: MilestoneWidthColumn, px: number) => {
  const [min, max] = MILESTONE_WIDTH_LIMIT[column];
  return Math.round(Math.min(max, Math.max(min, px)));
};

/**
 * Adjustable milestone columns. Put `style` on the element around the
 * rows; rows use `var(--ms-date)` / `var(--ms-dur)` in their grid template.
 */
export function useMilestoneColumnWidths() {
  const widths = store.useStore();
  const style = {
    "--ms-date": `${widths.date}px`,
    "--ms-dur": `${widths.duration}px`,
  } as CSSProperties;
  return {
    widths,
    style,
    setWidth: (column: MilestoneWidthColumn, px: number) =>
      store.setState((s) => ({ ...s, [column]: clampWidth(column, px) })),
    reset: (column: MilestoneWidthColumn) =>
      store.setState((s) => ({ ...s, [column]: MILESTONE_WIDTH_DEFAULT[column] })),
  };
}
