import { ICellComment } from "@/src/types/common/cellComment";

/**
 * Size Chart Template domain (Product Development → Size Chart Template).
 * Spec: "Size Chart Template--1st.pdf" (updated 05.09.2026).
 * No backend yet — shapes are what the UI stores locally and what an API
 * should return later.
 */

// ── Sizes ──────────────────────────────────────────────────────────────

export const DIMENSION_TYPES = ["Size", "Length"] as const;
export type DimensionType = (typeof DIMENSION_TYPES)[number];

/** Regional size labels shown on the website when filled in. */
export const SIZE_TYPE_KEYS = ["D", "US", "UK", "F", "AUS", "ASIAN"] as const;
export type SizeTypeKey = (typeof SIZE_TYPE_KEYS)[number];

export const SIZE_TYPE_LABELS: Record<SizeTypeKey, string> = {
  D: "D",
  US: "US",
  UK: "UK",
  F: "F",
  AUS: "Aus",
  ASIAN: "Asian",
};

export interface ISize {
  id: string;
  /** e.g. "XL", "32". Unique per dimension type. */
  name: string;
  dimensionType: DimensionType;
  /** Free text per region, e.g. { D: "48", US: "38" }. */
  sizeTypes: Partial<Record<SizeTypeKey, string>>;
  priceTag: boolean;
  /** Cell comments on the list grid, keyed by column. */
  cellComments?: Record<string, ICellComment>;
  createdAt: string;
}

// ── Size ranges ────────────────────────────────────────────────────────

export const DIMENSIONAL_OPTIONS = [
  { value: 1, label: "One Dimensional" },
  { value: 2, label: "2 Dimensional" },
  { value: 3, label: "3 Dimensional" },
] as const;
export type Dimensional = 1 | 2 | 3;

/** One row of "Group to Size Chart Info" — a value per size column. */
export interface IGradingRow {
  id: string;
  /** Extra-dimension label, e.g. Length "32"; "" for 1D ranges. */
  label: string;
  aiConnect: boolean;
  values: Record<string, string>;
}

export interface ISizeRange {
  id: string;
  name: string;
  image?: string;
  /** Size name every other size is graded from. */
  defaultSize: string;
  grading: boolean;
  dimensional: Dimensional | null;
  /** Size names picked per dimension type. */
  selection: Record<DimensionType, string[]>;
  /** Overview cells left ticked, keyed by `sizeCellKey`. */
  enabledCells: string[];
  /** Final sizes after Approve, e.g. ["30 / 32", "31 / 32"] or ["S", "M"]. */
  approvedSizes: string[];
  approvedAt?: string;
  rows: IGradingRow[];
  /** Cell comments on the list grid, keyed by column. */
  cellComments?: Record<string, ICellComment>;
  createdAt: string;
}

// ── POMs (points of measure) ───────────────────────────────────────────

export interface IPom {
  id: string;
  /** POM number, e.g. "0037". */
  code: string;
  description: string;
  image?: string;
  active: boolean;
  /** Cell comments on the list grid, keyed by column. */
  cellComments?: Record<string, ICellComment>;
  createdAt: string;
}

// ── Size chart templates ───────────────────────────────────────────────

export type MeasurementRowKind = "pom" | "divider";

/** Template = POM + Special Description + Comment + Size Range values. */
export interface IMeasurementRow {
  id: string;
  kind: MeasurementRowKind;
  pomId?: string;
  pomCode: string;
  description: string;
  specialDescription: string;
  comment: string;
  aiConnect: boolean;
  /** Nominated length for this row (from the range's Length picks), e.g. "32". */
  length?: string;
  /** size name → measurement. */
  values: Record<string, string>;
  /** Filled from the size range's own grading; the next typed value sets the real step. */
  autoGraded?: boolean;
  /** Cell comments keyed by column ("description", "size:M" …). */
  cellComments?: Record<string, ICellComment>;
}

export interface ITemplateDocument {
  id: string;
  name: string;
  type: string;
  size: number;
  version: number;
  description: string;
  createdAt: string;
}

export type TemplateStatus = "Draft" | "In Review" | "Approved";
export const TEMPLATE_STATUSES: TemplateStatus[] = [
  "Draft",
  "In Review",
  "Approved",
];

export const DIVISIONS = ["Men", "Women", "Kids", "Unisex"] as const;

/** Header block of the Measurement Chart. All free text. */
export interface ITemplateInfo {
  pattern: string;
  patternCode: string;
  style: string;
  styleName: string;
  timescheduleTheme: string;
  branch: string;
  productSuppliers: string;
  description: string;
  designer: string;
  technician: string;
  merchandiser: string;
  patternMaker: string;
  gradeRuleTemplate: string;
  patternOption: string;
  patternComment: string;
  revisionComment: string;
  comments: string;
}

export interface ISizeChartTemplate {
  id: string;
  /** Template code, e.g. "130-GP-000-12-130-GTX-132". */
  name: string;
  category: string;
  fit: string;
  division: string;
  image?: string;
  additionalImage?: string;
  gprDescription: string;
  gprHistory: string;
  sizeRangeId: string;
  status: TemplateStatus;
  unit: "CM" | "INCH";
  info: ITemplateInfo;
  rows: IMeasurementRow[];
  documents: ITemplateDocument[];
  /** Cell comments on the list grid, keyed by column. */
  cellComments?: Record<string, ICellComment>;
  createdAt: string;
}
