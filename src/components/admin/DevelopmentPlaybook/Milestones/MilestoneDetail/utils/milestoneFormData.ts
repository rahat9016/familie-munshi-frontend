import {
  CollectionType,
  ITimeSchedule,
  MILESTONE_KEYS,
  Quarter,
  QUARTERS,
} from "@/src/types/playbook";
import { emptyDates } from "../../../utils/playbookUtils";
import { MilestoneFormType } from "../Schema";

/** No empty option — Radix Select reserves "" for "nothing selected" (placeholder). */
export const QUARTER_OPTIONS = QUARTERS.map((q) => ({ label: q, value: q }));

/** Two columns like the spec sheet. */
const half = Math.ceil(MILESTONE_KEYS.length / 2);
export const MILESTONE_COLUMNS = [
  MILESTONE_KEYS.slice(0, half),
  MILESTONE_KEYS.slice(half),
];

export const toFormValues = (item?: ITimeSchedule): MilestoneFormType => ({
  collectionType: item?.collectionType ?? "Main Collection",
  quarter: item?.quarter ?? "",
  description: item?.description ?? "",
  dates: { ...emptyDates(), ...item?.dates },
});

export const toSchedulePatch = (
  data: MilestoneFormType
): Partial<ITimeSchedule> => ({
  collectionType: data.collectionType as CollectionType,
  quarter: data.quarter as Quarter | "",
  description: data.description.trim(),
  dates: { ...emptyDates(), ...data.dates },
});
