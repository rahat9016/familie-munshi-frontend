import {
  DIVISIONS,
  ISizeChartTemplate,
  ISizeRange,
  ITemplateInfo,
  TEMPLATE_STATUSES,
  TemplateStatus,
} from "@/src/types/sizeChart";
import { CATEGORY_OPTIONS } from "../../data/mockSizeChartData";
import { rangeSizes } from "../../utils/sizeChartUtils";
import { TemplateFormType } from "../Schema";
import { TemplateRow } from "../types";

/** GET /categories (style categories of every department) for the picker. */
export const TEMPLATE_CATEGORIES_ENDPOINT = "/categories";
export const TEMPLATE_CATEGORIES_QUERY_KEY = "style-categories";
/** API max page size — enough to list every category in one request. */
export const TEMPLATE_CATEGORIES_PARAMS = { page: 1, size: 100 };

/**
 * Category picker: API categories + built-in defaults + categories already
 * used by templates — de-duplicated by name (case-insensitive), A→Z.
 */
export const toCategoryOptions = (
  apiNames: string[],
  templates: ISizeChartTemplate[]
) => {
  const byKey = new Map<string, string>();
  [...apiNames, ...CATEGORY_OPTIONS, ...templates.map((t) => t.category)]
    .map((name) => name?.trim())
    .filter(Boolean)
    .forEach((name) => {
      const key = name.toLowerCase();
      if (!byKey.has(key)) byKey.set(key, name);
    });
  return [...byKey.values()]
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ label: name, value: name }));
};

export const DIVISION_OPTIONS = DIVISIONS.map((d) => ({ label: d, value: d }));
export const STATUS_OPTIONS = TEMPLATE_STATUSES.map((s) => ({
  label: s,
  value: s,
}));
export const UNIT_OPTIONS = [
  { label: "Centimeter (CM)", value: "CM" },
  { label: "Inch", value: "INCH" },
];

export const STATUS_BADGE: Record<TemplateStatus, string> = {
  Draft: "bg-light text-secondary-gary",
  "In Review": "bg-amber-50 text-amber-700",
  Approved: "bg-emerald-50 text-emerald-700",
};

export const EMPTY_INFO: ITemplateInfo = {
  pattern: "",
  patternCode: "",
  style: "",
  styleName: "",
  timescheduleTheme: "",
  branch: "",
  productSuppliers: "",
  description: "",
  designer: "",
  technician: "",
  merchandiser: "",
  patternMaker: "",
  gradeRuleTemplate: "",
  patternOption: "",
  patternComment: "",
  revisionComment: "",
  comments: "",
};

export const toFormValues = (item?: ISizeChartTemplate): TemplateFormType => ({
  name: item?.name ?? "",
  category: item?.category ?? "",
  fit: item?.fit ?? "",
  division: (item?.division as TemplateFormType["division"]) ?? "Men",
  sizeRangeId: item?.sizeRangeId ?? "",
  status: item?.status ?? "Draft",
  unit: item?.unit ?? "CM",
  gprDescription: item?.gprDescription ?? "",
  gprHistory: item?.gprHistory ?? "",
  image: item?.image ?? "",
});

const toFields = (data: TemplateFormType) => ({
  name: data.name.trim(),
  category: data.category.trim(),
  fit: data.fit.trim(),
  division: data.division,
  sizeRangeId: data.sizeRangeId,
  status: data.status as TemplateStatus,
  unit: data.unit as ISizeChartTemplate["unit"],
  gprDescription: data.gprDescription.trim(),
  gprHistory: data.gprHistory.trim(),
  image: data.image || undefined,
});

export const toNewTemplate = (
  data: TemplateFormType
): Omit<ISizeChartTemplate, "id" | "createdAt"> => ({
  ...toFields(data),
  info: { ...EMPTY_INFO, description: `${data.category} - ${data.fit}` },
  rows: [],
  documents: [],
});

export const toTemplatePatch = (data: TemplateFormType) => toFields(data);

export const toTemplateRows = (
  templates: ISizeChartTemplate[],
  ranges: ISizeRange[]
): TemplateRow[] =>
  templates.map((t) => {
    const range = ranges.find((r) => r.id === t.sizeRangeId);
    return {
      ...t,
      sizeRangeName: range?.name ?? "",
      selectedSizes: rangeSizes(range),
      defaultSize: range?.defaultSize ?? "",
    };
  });
