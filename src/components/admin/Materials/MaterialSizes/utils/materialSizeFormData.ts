import { IMaterialSize, MATERIAL_EDITOR_NAME } from "@/src/types/material";
import { MaterialSizeFormType } from "../Schema";

const newId = () =>
  `MS-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

/** Next free sort order: one past the highest. */
export const nextSortOrder = (items: IMaterialSize[]) =>
  items.reduce((max, s) => Math.max(max, s.sortOrder + 1), 0);

export const toFormValues = (
  item: IMaterialSize | undefined,
  items: IMaterialSize[]
): MaterialSizeFormType => ({
  size: item?.size ?? "",
  sortOrder: item?.sortOrder ?? nextSortOrder(items),
});

export const toMaterialSize = (
  data: MaterialSizeFormType,
  existing?: IMaterialSize
): IMaterialSize => ({
  id: existing?.id ?? newId(),
  size: data.size.trim(),
  sortOrder: data.sortOrder,
  createdAt: existing?.createdAt ?? new Date().toISOString(),
  createdBy: existing?.createdBy ?? MATERIAL_EDITOR_NAME,
});

export const isDuplicateSize = (
  items: IMaterialSize[],
  size: string,
  ignoreId?: string
) =>
  items.some(
    (s) => s.id !== ignoreId && s.size.toLowerCase() === size.trim().toLowerCase()
  );

/** Display order: sort order, then size name (2 before 10). */
export const sortSizes = (items: IMaterialSize[]) =>
  [...items].sort(
    (a, b) =>
      a.sortOrder - b.sortOrder ||
      a.size.localeCompare(b.size, undefined, { numeric: true })
  );

export const formatDateTime = (value?: string) =>
  value
    ? new Date(value).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
