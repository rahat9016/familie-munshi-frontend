import {
  APPLICATION_AREAS,
  ApplicationArea,
  IOtherOption,
} from "@/src/types/playbook";
import { OtherOptionFormType } from "../Schema";

export const APPLICATION_AREA_OPTIONS = APPLICATION_AREAS.map((a) => ({
  label: a,
  value: a,
}));

export const toFormValues = (item?: IOtherOption): OtherOptionFormType => ({
  name: item?.name ?? "",
  type: item?.type ?? "",
  applicationArea: item?.applicationArea ?? "Style",
  description: item?.description ?? "",
  images: item?.images ?? [],
});

/** Reuse the stored spelling of an existing type ("fit" → "Fit"). */
export const toOptionPayload = (
  data: OtherOptionFormType,
  existingTypes: string[]
) => {
  const type = data.type.trim();
  return {
    name: data.name.trim(),
    type: existingTypes.find((t) => t.toLowerCase() === type.toLowerCase()) ?? type,
    applicationArea: data.applicationArea as ApplicationArea,
    description: data.description.trim(),
    images: data.images,
  };
};

/** Same name inside one type = duplicate (case-insensitive). */
export const isDuplicateOption = (
  options: IOtherOption[],
  data: OtherOptionFormType,
  ignoreId?: string
) =>
  options.some(
    (o) =>
      o.id !== ignoreId &&
      o.type.toLowerCase() === data.type.trim().toLowerCase() &&
      o.name.toLowerCase() === data.name.trim().toLowerCase()
  );

export const typesOf = (options: IOtherOption[]) =>
  [...new Set(options.map((o) => o.type))].sort((a, b) => a.localeCompare(b));

/** Free-text search over every text column. */
export const searchOptions = (options: IOtherOption[], search: string) => {
  const q = search.trim().toLowerCase();
  if (!q) return options;
  return options.filter((o) =>
    `${o.name} ${o.type} ${o.applicationArea} ${o.description}`.toLowerCase().includes(q)
  );
};
