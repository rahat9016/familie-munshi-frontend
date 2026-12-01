import {
  COLLECTION_TYPES,
  CollectionType,
  ITimeSchedule,
} from "@/src/types/playbook";
import { durationLabel, emptyDates, totalDuration } from "../../utils/playbookUtils";
import { TimeScheduleFormType } from "../Schema";
import { TimeScheduleFilterField, TimeScheduleFilters } from "../types";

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

/** Text shown in a filterable column, also used as its filter value. */
export const filterValueOf = (
  item: ITimeSchedule,
  field: TimeScheduleFilterField
) =>
  field === "totalDuration"
    ? durationLabel(totalDuration(item.dates))
    : item[field];

export const filterOptionsOf = (
  schedules: ITimeSchedule[],
  field: TimeScheduleFilterField
) => [...new Set(schedules.map((s) => filterValueOf(s, field)))];

export const applyFilters = (
  schedules: ITimeSchedule[],
  filters: TimeScheduleFilters,
  search: string
) => {
  const q = search.trim().toLowerCase();
  return schedules.filter((s) => {
    if (q && !`${s.name} ${s.collectionType} ${s.description}`.toLowerCase().includes(q))
      return false;
    return (Object.keys(filters) as TimeScheduleFilterField[]).every((field) => {
      const selected = filters[field];
      return !selected?.length || selected.includes(filterValueOf(s, field));
    });
  });
};
