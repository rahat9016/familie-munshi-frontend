import {
  DIMENSION_TYPES,
  ISize,
  SIZE_TYPE_KEYS,
  SizeTypeKey,
} from "@/src/types/sizeChart";
import { SizeFormType } from "../Schema";
import { SizeFilterField, SizeFilters } from "../types";

export const DIMENSION_TYPE_OPTIONS = DIMENSION_TYPES.map((d) => ({
  label: d,
  value: d,
}));

export const DIMENSION_BADGE: Record<ISize["dimensionType"], string> = {
  Size: "bg-primary/10 text-primary",
  Length: "bg-sky-50 text-sky-700",
};

export const toFormValues = (item?: ISize): SizeFormType => ({
  name: item?.name ?? "",
  dimensionType: item?.dimensionType ?? "Size",
  sizeTypes: Object.fromEntries(
    SIZE_TYPE_KEYS.map((k) => [k, item?.sizeTypes[k] ?? ""])
  ) as SizeFormType["sizeTypes"],
});

/** Form → store shape; blank size types are dropped. */
export const toSizePayload = (data: SizeFormType) => ({
  name: data.name.trim(),
  dimensionType: data.dimensionType,
  sizeTypes: Object.fromEntries(
    SIZE_TYPE_KEYS.map((k) => [k, data.sizeTypes[k]?.trim() ?? ""]).filter(
      ([, v]) => v
    )
  ) as Partial<Record<SizeTypeKey, string>>,
});

/** Same name inside one dimension type = duplicate (case-insensitive). */
export const isDuplicateSize = (
  sizes: ISize[],
  data: SizeFormType,
  ignoreId?: string
) =>
  sizes.some(
    (s) =>
      s.id !== ignoreId &&
      s.dimensionType === data.dimensionType &&
      s.name.toLowerCase() === data.name.trim().toLowerCase()
  );

/** Value a size shows in one column filter ("Yes"/"No" for Price Tag). */
export const sizeFilterValue = (size: ISize, field: SizeFilterField) =>
  field === "priceTag" ? (size.priceTag ? "Yes" : "No") : size[field];

/** Distinct filter options, in master-list order. */
export const sizeFilterOptions = (sizes: ISize[], field: SizeFilterField) =>
  field === "priceTag"
    ? ["Yes", "No"]
    : [...new Set(sizes.map((s) => sizeFilterValue(s, field)))];

export const applySizeFilters = (
  sizes: ISize[],
  filters: SizeFilters,
  search: string
) => {
  const q = search.trim().toLowerCase();
  return sizes.filter((s) => {
    if (
      q &&
      ![s.name, ...Object.values(s.sizeTypes)].join(" ").toLowerCase().includes(q)
    )
      return false;
    return (Object.keys(filters) as SizeFilterField[]).every((field) => {
      const selected = filters[field];
      return !selected?.length || selected.includes(sizeFilterValue(s, field));
    });
  });
};
