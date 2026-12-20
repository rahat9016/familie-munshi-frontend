import {
  COLLECTION_TYPES,
  CollectionType,
  ITimeSchedule,
} from "@/src/types/playbook";
import { emptyDates } from "../../utils/playbookUtils";
import { TimeScheduleFormType } from "../Schema";

export const COLLECTION_TYPE_OPTIONS = COLLECTION_TYPES.map((c) => ({
  label: c,
  value: c,
}));

export const toFormValues = (item?: ITimeSchedule): TimeScheduleFormType => ({
  name: item?.name ?? "",
  collectionType: item?.collectionType ?? "Main Collection",
});

/** New schedule starts without dates — they are fixed on the detail page. */
export const toNewSchedule = (data: TimeScheduleFormType) => ({
  name: data.name.trim(),
  collectionType: data.collectionType as CollectionType,
  quarter: "" as const,
  description: "",
  dates: emptyDates(),
});

export const isDuplicateSchedule = (
  schedules: ITimeSchedule[],
  name: string,
  ignoreId?: string
) =>
  schedules.some(
    (s) => s.id !== ignoreId && s.name.toLowerCase() === name.trim().toLowerCase()
  );

/** Free-text search over name, collection type and description. */
export const searchSchedules = (schedules: ITimeSchedule[], search: string) => {
  const q = search.trim().toLowerCase();
  if (!q) return schedules;
  return schedules.filter((s) =>
    `${s.name} ${s.collectionType} ${s.description}`.toLowerCase().includes(q)
  );
};
