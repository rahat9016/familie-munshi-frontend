import { EMPTY_INFO } from "@/src/components/admin/SizeChart/Templates/utils/templateFormData";
import { IMeasurementRow, ISizeChartTemplate, ITemplateInfo } from "@/src/types/sizeChart";
import { DocState, IStyleSizeChart } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { StyleSizeSetup } from "../../../hooks/useStyleSizeSetup";

/** "style number-serial number"; never reuses a number that is still in the list. */
export const nextNumber = (articleId: string, charts: IStyleSizeChart[]) => {
  const serials = charts.map((c) => Number(c.number.slice(c.number.lastIndexOf("-") + 1)) || 0);
  return `${articleId}-${String(Math.max(0, ...serials) + 1).padStart(2, "0")}`;
};

export const copyRows = (rows: IMeasurementRow[]): IMeasurementRow[] =>
  structuredClone(rows).map((r) => ({ ...r, id: newLocalId("mr") }));

interface ChartSource {
  info?: ITemplateInfo;
  sizeRangeId?: string;
  templateName?: string;
  unit?: IStyleSizeChart["unit"];
  images?: string[];
  rows?: IMeasurementRow[];
}

/** New draft for this style, empty or filled from a chart / template. */
export const newSizeChart = (
  articleId: string,
  charts: IStyleSizeChart[],
  setup: StyleSizeSetup,
  user: string,
  from: ChartSource = {}
): IStyleSizeChart => {
  const number = nextNumber(articleId, charts);
  return {
    id: newLocalId("sc"),
    number,
    info: {
      ...EMPTY_INFO,
      ...from.info,
      style: articleId,
      patternCode: number,
      branch: setup.branch,
      productSuppliers: setup.supplier,
      revisionComment: "",
    },
    inspectionRelevant: false,
    sizeRangeId: from.sizeRangeId ?? setup.range?.id ?? "",
    templateName: from.templateName ?? setup.template?.name ?? "",
    phase: "Sample",
    state: "DRAFT",
    revision: 1,
    unit: from.unit ?? "CM",
    images: from.images ?? [],
    rows: copyRows(from.rows ?? []),
    modifiedAt: nowIso(),
    modifiedBy: user,
    stateModifiedAt: "",
  };
};

export const fromTemplate = (t: ISizeChartTemplate): ChartSource => ({
  info: t.info,
  sizeRangeId: t.sizeRangeId,
  templateName: t.name,
  unit: t.unit,
  images: [t.image ?? "", t.additionalImage ?? ""],
  rows: t.rows,
});

/** Re-opening an approved / freezed chart starts the next revision. */
export const statePatch = (chart: IStyleSizeChart, state: DocState): Partial<IStyleSizeChart> => ({
  state,
  stateModifiedAt: nowIso(),
  ...(state === "DRAFT" ? { revision: chart.revision + 1 } : {}),
});

/** The chart in the shape the Size Chart Template parts (POM table, PDF) use. */
export const asTemplate = (chart: IStyleSizeChart): ISizeChartTemplate => ({
  id: chart.id,
  name: chart.templateName,
  category: "",
  fit: "",
  division: "",
  gprDescription: "",
  gprHistory: "",
  sizeRangeId: chart.sizeRangeId,
  status: "Draft",
  unit: chart.unit,
  info: chart.info,
  rows: chart.rows,
  documents: [],
  createdAt: chart.modifiedAt,
});

export const rangeMismatch = (wanted: string | undefined, actual: string, name?: string) =>
  wanted === actual ? undefined : `Different size range${name ? ` (${name})` : ""} — it must match this style's`;
