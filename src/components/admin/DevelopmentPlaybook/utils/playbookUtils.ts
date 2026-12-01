import {
  MILESTONE_KEYS,
  MilestoneDates,
  MilestoneKey,
} from "@/src/types/playbook";
import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  format,
  isValid,
  parseISO,
} from "date-fns";

export const PLAYBOOK_ROUTE = "/admin/product-development/development-playbook";
export const OTHERS_ROUTE = `${PLAYBOOK_ROUTE}/others`;
export const scheduleRoute = (id: string) => `${PLAYBOOK_ROUTE}/${id}`;

export const emptyDates = (): MilestoneDates =>
  Object.fromEntries(MILESTONE_KEYS.map((k) => [k, ""])) as MilestoneDates;

const toDate = (value?: string) => {
  if (!value) return null;
  const d = parseISO(value);
  return isValid(d) ? d : null;
};

/** Whole days from `from` to `to`; null when either date is missing. */
export const daysBetween = (from?: string, to?: string) => {
  const a = toDate(from);
  const b = toDate(to);
  return a && b ? differenceInCalendarDays(b, a) : null;
};

/** `yyyy-MM-dd` + days → `yyyy-MM-dd`; "" when the start date is missing. */
export const plusDays = (value: string, days: number) => {
  const d = toDate(value);
  return d ? format(addDays(d, days), "yyyy-MM-dd") : "";
};

/** Duration of a milestone = days until the next milestone in the list. */
export const milestoneDuration = (dates: MilestoneDates, key: MilestoneKey) => {
  const next = MILESTONE_KEYS[MILESTONE_KEYS.indexOf(key) + 1];
  return next ? daysBetween(dates[key], dates[next]) : null;
};

/** First dated milestone → last dated milestone, 0 when fewer than two. */
export const totalDuration = (dates: MilestoneDates) => {
  const filled = MILESTONE_KEYS.map((k) => dates[k]).filter((v) => toDate(v));
  if (filled.length < 2) return 0;
  return daysBetween(filled[0], filled[filled.length - 1]) ?? 0;
};

/** Final order → last delivery day. */
export const productionDuration = (dates: MilestoneDates) =>
  daysBetween(dates.finalOrder, dates.deliveryTill) ?? 0;

export const formatMilestoneDate = (value?: string) => {
  const d = toDate(value);
  return d ? format(d, "M/d/yyyy") : "";
};

export const weekdayOf = (value?: string) => toDate(value)?.getDay() ?? null;

/** Seed helper: move every date by whole months. */
export const shiftDates = (
  dates: MilestoneDates,
  months: number
): MilestoneDates =>
  Object.fromEntries(
    MILESTONE_KEYS.map((k) => {
      const d = toDate(dates[k]);
      return [k, d ? format(addMonths(d, months), "yyyy-MM-dd") : ""];
    })
  ) as MilestoneDates;

export const durationLabel = (days: number) =>
  `${days} day${Math.abs(days) === 1 ? "" : "s"}`;
