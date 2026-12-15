import { SEED_TEMPLATES } from "@/src/components/admin/SizeChart/data/mockSizeChartData";
import { IMeasurementRow } from "@/src/types/sizeChart";
import { IStyleSizeChart } from "@/src/types/styleWorkspace";
import { ARTICLE_IMAGES } from "./mockWorkspaceData";

export interface IStyleIndexItem {
  style: string;
  image: string;
  styleType: string;
  mainClass: string;
  sizeRangeId: string;
  /** Size chart template picked on the style's Properties page. */
  templateName: string;
}

export const DEFAULT_TEMPLATE_NAME = "130-GP-000-12-130-GTX-132";

const style = (code: string, extra: Partial<IStyleIndexItem> = {}): IStyleIndexItem => ({
  style: code,
  image: ARTICLE_IMAGES[0].src,
  styleType: "Apparel",
  mainClass: "T-shirts",
  sizeRangeId: "sr-letter",
  templateName: DEFAULT_TEMPLATE_NAME,
  ...extra,
});

/** Demo styles whose size charts can be copied ("New from Size Chart"). */
export const STYLE_INDEX: IStyleIndexItem[] = [
  style("212632"),
  style("212633", { image: ARTICLE_IMAGES[1].src, templateName: "130-GP-000-12-130-GTR-138" }),
  style("212634", { image: ARTICLE_IMAGES[2].src }),
  style("213232", { mainClass: "Sweatshirts", templateName: "130-GP-000-12-130-GTR-138" }),
  style("350114", { image: ARTICLE_IMAGES[1].src, mainClass: "Blouses", sizeRangeId: "sr-rtw-female", templateName: "" }),
  style("2126328", { image: "", mainClass: "Denim", sizeRangeId: "sr-inch-2dim", templateName: "" }),
];

const linear = (columns: string[], baseIndex: number, base: number, step: number) =>
  Object.fromEntries(columns.map((c, i) => [c, String(Math.round((base + (i - baseIndex) * step) * 100) / 100)]));

const INCH = ["30", "31", "32", "33", "34", "35", "36", "38"];
const RTW = ["XS", "S", "M", "L", "XL"];

const plainRow = (id: string, pomCode: string, description: string, values: Record<string, string>): IMeasurementRow => ({
  id,
  kind: "pom",
  pomCode,
  description,
  specialDescription: "",
  comment: "",
  aiConnect: false,
  values,
});

const rowsFor = (item: IStyleIndexItem): IMeasurementRow[] => {
  if (item.sizeRangeId === "sr-inch-2dim")
    return [
      plainRow("d-1", "0043", "waist", linear(INCH, 3, 44.5, 1.25)),
      plainRow("d-2", "0044", "waistband height", linear(INCH, 3, 4.2, 0)),
      plainRow("d-3", "0064", "hip width", linear(INCH, 3, 51.5, 1.1)),
      plainRow("d-4", "0140", "thigh", linear(INCH, 3, 32.5, 0.6)),
      plainRow("d-5", "0146", "knee width", linear(INCH, 3, 21, 0.4)),
    ];
  if (item.sizeRangeId === "sr-rtw-female")
    return [
      plainRow("f-1", "0001", "body length from high point shoulder", linear(RTW, 2, 64, 1.5)),
      plainRow("f-2", "0036", "chest front, 2 cm under armhole", linear(RTW, 2, 48, 2)),
    ];
  return structuredClone((SEED_TEMPLATES.find((t) => t.name === item.templateName) ?? SEED_TEMPLATES[0]).rows);
};

const DATE = "2026-12-08T09:30:00.000Z";

export const seedSizeCharts = (articleId: string): IStyleSizeChart[] => {
  const item = STYLE_INDEX.find((s) => s.style === articleId) ?? style(articleId);
  const template = SEED_TEMPLATES.find((t) => t.name === item.templateName);
  const denim = item.sizeRangeId === "sr-inch-2dim";
  const chart = (n: number, extra: Partial<IStyleSizeChart>, description: string, comments: string): IStyleSizeChart => ({
    id: `sc-${n}`,
    number: `${articleId}-${String(n).padStart(2, "0")}`,
    info: {
      ...SEED_TEMPLATES[0].info,
      style: articleId,
      patternCode: `${articleId}-${String(n).padStart(2, "0")}`,
      description,
      comments,
    },
    inspectionRelevant: false,
    sizeRangeId: item.sizeRangeId,
    templateName: template?.name ?? "",
    phase: "Sample",
    state: "DRAFT",
    revision: 1,
    unit: "CM",
    images: [],
    rows: rowsFor(item).map((r) => ({ ...r, id: `sc${n}-${r.id}` })),
    modifiedAt: DATE,
    modifiedBy: "Md Shah Miran Munshi",
    stateModifiedAt: "",
    ...extra,
  });
  const fit = denim ? "CARSON - slim fit tapered - straight waistband" : (template?.info.description ?? "Regular Fit");
  return [
    chart(1, {}, fit, "ground pattern: 130-GP-000-12-130-GTR-137\nFor shoulder seam position, please follow sketch!"),
    chart(
      2,
      { state: "APPROVED", phase: "Production", revision: 3, inspectionRelevant: true, stateModifiedAt: DATE },
      fit,
      "Approved for production. Measure flat, without stretching."
    ),
  ];
};
