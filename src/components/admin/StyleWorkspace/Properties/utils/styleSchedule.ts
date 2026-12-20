import { ITimeSchedule, MILESTONE_KEYS, MilestoneDates } from "@/src/types/playbook";
import { toFormValues } from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/utils/milestoneFormData";

/** The schedule as this style sees it: playbook dates + its own changes. */
export const styleScheduleValues = (schedule: ITimeSchedule, overrides: Partial<MilestoneDates>) =>
  toFormValues({ ...schedule, dates: { ...schedule.dates, ...overrides } });

/** Only the dates that differ from the playbook are kept for the style. */
export const scheduleOverrides = (schedule: ITimeSchedule, dates: MilestoneDates): Partial<MilestoneDates> =>
  Object.fromEntries(MILESTONE_KEYS.filter((k) => (dates[k] ?? "") !== (schedule.dates[k] ?? "")).map((k) => [k, dates[k] ?? ""]));

/** "12.03.2027", or "no date". */
export const shortDate = (value?: string) => {
  if (!value) return "no date";
  const [y, m, d] = value.split("-");
  return d && m && y ? `${d}.${m}.${y}` : value;
};
