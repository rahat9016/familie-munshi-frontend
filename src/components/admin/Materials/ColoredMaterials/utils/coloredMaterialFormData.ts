import {
  COLORED_MATERIAL_STANDARDS,
  COLORED_MATERIAL_STATUSES,
  ColoredMaterialStatus,
  IColoredMaterial,
  MATERIAL_EDITOR_NAME,
} from "@/src/types/material";
import { ColoredMaterialFormType } from "../Schema";

export const STATUS_OPTIONS = COLORED_MATERIAL_STATUSES.map((s) => ({
  label: s,
  value: s,
}));

export const COLOR_STANDARD_OPTIONS = COLORED_MATERIAL_STANDARDS.map((s) => ({
  label: s,
  value: s,
}));

export const STATUS_BADGE: Record<ColoredMaterialStatus, string> = {
  New: "bg-sky-50 text-sky-700 border-sky-200",
  "In Development": "bg-amber-50 text-amber-700 border-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Dropped: "bg-rose-50 text-rose-700 border-rose-200",
};

const newId = () =>
  `CM-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

const nowIso = () => new Date().toISOString();

export const toFormValues = (item?: IColoredMaterial): ColoredMaterialFormType => ({
  name: item?.name ?? "",
  image: item?.image ?? "",
  printDesign: item?.printDesign ?? "",
  colorSpecification: item?.colorSpecification ?? "",
  description: item?.description ?? "",
  pantone: item?.pantone ?? "",
  colorStandard: item?.colorStandard ?? "",
  status: item?.status ?? "New",
  active: item?.active ?? true,
});

/** Form → record; keeps the created stamp when editing. */
export const toColoredMaterial = (
  data: ColoredMaterialFormType,
  existing?: IColoredMaterial
): IColoredMaterial => {
  const now = nowIso();
  return {
    id: existing?.id ?? newId(),
    name: data.name.trim(),
    image: data.image || undefined,
    printDesign: data.printDesign.trim(),
    colorSpecification: data.colorSpecification.trim(),
    description: data.description.trim(),
    pantone: data.pantone.trim(),
    colorStandard: data.colorStandard,
    status: data.status as ColoredMaterialStatus,
    active: data.active,
    createdAt: existing?.createdAt ?? now,
    createdBy: existing?.createdBy ?? MATERIAL_EDITOR_NAME,
    modifiedAt: now,
    modifiedBy: MATERIAL_EDITOR_NAME,
  };
};

export const isDuplicateName = (
  items: IColoredMaterial[],
  name: string,
  ignoreId?: string
) =>
  items.some(
    (c) => c.id !== ignoreId && c.name.toLowerCase() === name.trim().toLowerCase()
  );

/** "cw1: Dark silver" → "cw1: Dark silver (copy)", "(copy 2)", … */
export const toDuplicate = (
  item: IColoredMaterial,
  items: IColoredMaterial[]
): IColoredMaterial => {
  let name = `${item.name} (copy)`;
  for (let n = 2; isDuplicateName(items, name); n++) name = `${item.name} (copy ${n})`;
  const now = nowIso();
  return {
    ...item,
    id: newId(),
    name,
    createdAt: now,
    createdBy: MATERIAL_EDITOR_NAME,
    modifiedAt: now,
    modifiedBy: MATERIAL_EDITOR_NAME,
  };
};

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
