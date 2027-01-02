import { ICellComment } from "@/src/types/common/cellComment";
import { IMeasurementRow, ITemplateInfo } from "@/src/types/sizeChart";

/**
 * Style (article) workspace domain — everything that hangs off one article:
 * samples, review canvases, sourcing, issues, specification, documents.
 * Spec: "Task 11th.pdf" pages 18–47. No backend yet — shapes are what the
 * UI stores locally and what an API should return later.
 */

// ── Samples ────────────────────────────────────────────────────────────

export const SAMPLE_TYPES = [
  "Deco Sample",
  "Development Sample",
  "First Production Reference Sample (FP Sample)",
  "Fitting Sample",
  "Pre-Production Sample",
  "Proto Sample",
  "Salesman Sample",
  "Counter Sample",
  "Shooting Sample",
  "Size Set Sample",
  "Washing Reference Sample",
  "Strike Off",
  "Mock-Up",
  "Fabric Hanger",
  "Wash Panel",
  "Bulk Fabric",
] as const;
export type SampleType = (typeof SAMPLE_TYPES)[number];

export const SAMPLE_REQUEST_STATUSES = ["Requested", "Completed", "Cancelled"] as const;
export type SampleRequestStatus = (typeof SAMPLE_REQUEST_STATUSES)[number];

export const SAMPLE_APPROVAL_STATUSES = ["", "Approved", "Rejected & Resubmitted", "Rejected"] as const;
export type SampleApprovalStatus = (typeof SAMPLE_APPROVAL_STATUSES)[number];

export interface ISample {
  id: string;
  /** e.g. "Proto Sample - 212632 - Texeurop (BD) Ltd. - 59D1" */
  name: string;
  supplier: string;
  supplierId: string;
  type: SampleType;
  requestStatus: SampleRequestStatus;
  supplierRequest: string;
  colorway: string;
  size: string;
  quantity: number;
  specialInstructions: string;
  supplierPo: string;
  planHandoverDate: string;
  approvalStatus: SampleApprovalStatus;
  receivedDate: string;
  reviewDate: string;
  responsibleUsers: string;
  actualHandoverDate?: string;
  delayReason?: string;
  /** Review comments per column key. */
  cellComments?: Record<string, ICellComment>;
  createdAt: string;
}

// ── Style reviews (Data Sheet comments) + canvas ───────────────────────

export type CanvasShapeKind =
  | "rect"
  | "roundRect"
  | "ellipse"
  | "triangle"
  | "pentagon"
  | "callout"
  | "blockArrow"
  | "check"
  | "cross"
  | "star";

export type CanvasElementKind =
  | CanvasShapeKind
  | "line"
  | "arrow"
  | "pen"
  | "text"
  | "image";

export interface ICanvasElement {
  id: string;
  kind: CanvasElementKind;
  /** Bounding box in page units (A4 page = 595 × 842). */
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  stroke: string;
  fill: string;
  strokeWidth: number;
  /** Free-hand points relative to (x, y), flattened [x0, y0, x1, y1, …]. */
  points?: number[];
  /** Line/arrow: true when it runs from bottom-left to top-right. */
  flipY?: boolean;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  textAlign?: "left" | "center" | "right";
  color?: string;
  src?: string;
  flipH?: boolean;
  flipV?: boolean;
  dash?: CanvasDash;
  /** 100–900; falls back to `bold`. */
  fontWeight?: number;
  paragraph?: CanvasParagraph;
  verticalAlign?: "top" | "middle" | "bottom";
  /** Text box height follows its text. */
  autoSize?: boolean;
  listType?: "none" | "bullet" | "ordered";
  /** Indentation steps. */
  indent?: number;
  link?: string;
  /** Image: visible part, as fractions of the uncropped box. */
  crop?: ICanvasCrop;
  /** Image: how the picture fills its (uncropped) box. */
  fit?: "contain" | "cover" | "fill";
}

export type CanvasDash = "solid" | "dashed" | "dotted" | "dashdot";
export type CanvasParagraph = "normal" | "h1" | "h2" | "h3";

export interface ICanvasCrop {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ICanvasNote {
  id: string;
  /** Rich text (HTML). Notes written before rich text are plain text. */
  text: string;
  author?: string;
  createdAt?: string;
}

export interface ICanvasPage {
  id: string;
  elements: ICanvasElement[];
  notes: ICanvasNote[];
}

export const PAPER_SIZES = {
  A4: { w: 595, h: 842 },
  A3: { w: 842, h: 1191 },
  Letter: { w: 612, h: 792 },
} as const;
export type PaperSize = keyof typeof PAPER_SIZES;

export interface ICanvasDoc {
  paper: PaperSize;
  pages: ICanvasPage[];
  updatedAt: string;
}

export interface IStyleReview {
  id: string;
  sampleId: string;
  /** e.g. "Salesman Sample Comment" */
  name: string;
  /** "Final" = saved & finished (opens in view mode, can be edited again); only "Approved" is locked. */
  state: "Draft" | "Final" | "Approved";
  canvas: ICanvasDoc | null;
  createdAt: string;
}

// ── Sourcing: Costing ─────────────────────────────────────────────────

export const QUOTE_STATUSES = ["Proto", "SMS", "Final Order"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];
export const DOC_STATES = ["DRAFT", "APPROVED", "FREEZED"] as const;
export type DocState = (typeof DOC_STATES)[number];

export interface IOperationCost {
  id: string;
  name: string;
  description: string;
  cost: number;
  cellComments?: Record<string, ICellComment>;
}

export const BOM_SECTIONS = [
  "Fabric",
  "Yarn",
  "Lining",
  "Interlining",
  "Padding",
  "Trim",
  "Labelling",
  "Packing",
  "Finishing",
  "Artwork",
  "Add-Ons",
] as const;
export type BomSection = (typeof BOM_SECTIONS)[number];

export interface IMaterialCost {
  id: string;
  section: BomSection;
  keyMaterial: string;
  /** Legacy "Product" column — shown as Material Source when that is empty. */
  product: string;
  /** BOM placement this line comes from; its BOM fields are filled from it. */
  placementId?: string;
  /** Added by hand on the Cost Scenario (not from the BOM). */
  manual?: boolean;
  /** Qty is the BOM's (read-only); false while the BOM line has none. */
  qtyFromBom?: boolean;
  materialSource?: string;
  materialCode?: string;
  description: string;
  color: string;
  unitCost: number;
  exchangeRate: number;
  qty: number;
  /** Percent, e.g. 3 = 3 %. */
  wastage: number;
  cellComments?: Record<string, ICellComment>;
}

/** Quote state: Draft (orange) keeps the cost scenario editable, Approved (green) locks it. */
export const QUOTE_STATES = ["DRAFT", "APPROVED", "REJECTED"] as const;
export type QuoteState = (typeof QUOTE_STATES)[number];

export interface ISupplierQuote {
  id: string;
  name: string;
  supplierRequest: string;
  supplier: string;
  supplierId: string;
  offeredPrice: number;
  quoteStatus: QuoteStatus;
  colors: string;
  mainClass: string;
  state: QuoteState;
  minQtyPerColor: number;
  minQtyPerOrder: number;
  transportMode: string;
  plannedHandoverDate: string;
  calcBlockDateGreige: string;
  calcBlockDateColor: string;
  // Cost scenario
  branch: string;
  factory: string;
  countryOfOrigin: string;
  shippingPort: string;
  transitDays: number;
  /** Days; shown on the Cost Scenario summary. */
  fabricTransit?: number;
  fabricProdDyeing?: number;
  garmentProd?: number;
  /** Legacy — the currency now comes from the factory (Supplier page). */
  purchaseCurrency: string;
  useOfferedPrice: boolean;
  priceComment: string;
  operations: IOperationCost[];
  materials: IMaterialCost[];
  createdAt: string;
  /** Review comments on the quotes chart, per column key. */
  cellComments?: Record<string, ICellComment>;
}

// ── Sourcing: Orders ───────────────────────────────────────────────────

export interface ISupplierPo {
  id: string;
  po: string;
  targetDate: string;
  confirmedDate: string;
  /** Actual time of arrival — shown on Issues as "Actual TA". */
  actualTa: string;
  /** Kept equal to the sum of `lines` once the PO has any. */
  orderQty: number;
  /** Legacy — Order Extension is worked out from `firstOrderQty` (see `extensionOf`). */
  orderExtension: number;
  /** Total Order Qty per Style SKU, keyed `${colorway}|${size}`. */
  lines?: Record<string, number>;
  /** Order Qty of the customer's first order — Order Extension is the change since. */
  firstOrderQty?: number;
  /** Per style, in order of first order (1, 2, 3…); one customer keeps one number. */
  customerNumber?: string;
  customerName?: string;
  recipientAddress?: string;
  warehouseLocation?: string;
  contactNumber?: string;
  email?: string;
  /** Website order (Custom-Teamwear bulk order) this PO was made from. */
  orderNumber?: string;
  /** The customer cancelled that order — the PO shows red until it is deleted here. */
  cancelled?: boolean;
  /** Supplier PO grid comments, keyed by column. */
  cellComments?: Record<string, ICellComment>;
  /** PO detail grid: comments per Style SKU id, keyed by column. */
  skuComments?: Record<string, Record<string, ICellComment>>;
  /** PO detail grid: Style SKU ids in the order they were dragged to. */
  skuOrder?: string[];
}

// ── Sourcing: Supplier Request ─────────────────────────────────────────

export const SR_TYPES = ["Proto", "SMS", "Production", "Deco", "Shooting"] as const;
export type SrType = (typeof SR_TYPES)[number];

export const SR_TEMPLATES = [
  "Master WS with No Proto",
  "Master W.S. with Proto",
  "Proto Comment W.S. No SMS",
  "Proto Comment W.S. with SMS",
  "Production W.S.",
  "Free For Production",
  "Free For Production for Multi-Pack",
  "Counter Source",
] as const;

export const DATA_PACKAGE_TEMPLATES = [
  "Full Tech Pack",
  "Engineering Blueprint",
  "Full Worksheet - Production",
  "Full Worksheet - Production Pantone",
  "Full Worksheet - Sample",
  "Full Worksheet - Sample Pantone",
] as const;

export const SR_STATES = ["DRAFT", "ISSUED", "COMPLETE"] as const;
export type SrState = (typeof SR_STATES)[number];

export const SR_STATUSES = ["Requested", "Completed", "Cancelled", "Rejected"] as const;
export type SrStatus = (typeof SR_STATUSES)[number];

export const DATA_SHEET_TYPES = [
  "Image Data Sheet",
  "Style BOM",
  "Size Chart",
  "Spec Data Sheet",
  "Style Review",
] as const;
export type DataSheetType = (typeof DATA_SHEET_TYPES)[number];

/** A data sheet that can be packed into a supplier PDF. */
export interface IDataSheetRef {
  id: string;
  name: string;
  description: string;
  type: DataSheetType;
  phase: "Sample" | "Production" | "";
  state: DocState;
  modifiedAt: string;
  modifiedBy: string;
}

export interface IGeneratedPdf {
  id: string;
  name: string;
  size: number;
  createdAt: string;
}

export interface ISupplierRequest {
  id: string;
  name: string;
  srType: SrType;
  template: string;
  dataPackageTemplate: string;
  supplier: string;
  dueDate: string;
  /** Saved state; COMPLETE also shows once the style is promoted past `issuedAtStatus` (see `srStateOf`). */
  state: SrState;
  srStatus: SrStatus;
  sampleIds: string[];
  /** Data sheets in print order; comment sheets (Style Review) are added last. */
  dataSheetIds: string[];
  includeCoverSheet: boolean;
  coverMessage: string;
  /** Cover sheet disclaimer; undefined = the default text. */
  disclaimer?: string;
  /** Setup → Tech Pack "Special Comment". */
  specialComment?: string;
  pdf: IGeneratedPdf | null;
  /** Style's Promote Status when the PDF was generated / issued. */
  issuedAtStatus?: PromoteStatus;
  /** Promote Status the style's comment sheets were last added at (undefined = Concept). */
  commentSyncStatus?: PromoteStatus;
  /** Supplier Requests grid comments, keyed by column. */
  cellComments?: Record<string, ICellComment>;
  /** Setup → Tech Pack grid comments, keyed by column. */
  techPackComments?: Record<string, ICellComment>;
  /** Data Package → Data Sheets grid: comments per data sheet id, keyed by column. */
  sheetComments?: Record<string, Record<string, ICellComment>>;
  stateModifiedAt: string;
  createdAt: string;
}

// ── Sourcing: Sales contract + inspections ─────────────────────────────

/** PO-Type printed on a Sales Contract (asked when an approved contract is issued again). */
export const PO_TYPES = [
  "Standard",
  "Purchase Order Release",
  "Purchase Order Hold",
  "Purchase Order Cancel",
  "Amended PO",
  "Purchase Order Closed",
] as const;
export type PoType = (typeof PO_TYPES)[number];

/** A generated Sales Contract PDF once it is Issued or Approved (History box). */
export interface IContractPdf {
  id: string;
  pdf: IGeneratedPdf;
  status: "ISSUED" | "APPROVED";
  poType: PoType;
  /** PO numbers printed in it. */
  poNumbers: string[];
  cellComments?: Record<string, ICellComment>;
}

/** Generated contract that is not Issued / Approved yet. */
export type IContractDraft = Omit<IContractPdf, "status" | "cellComments">;

/**
 * Sourcing → Sales Contract. Fields marked optional were added in the review
 * of 31.12.2026; contracts stored before still load (undefined = derived).
 */
export interface ISalesContract {
  /** Legacy single PO number (before `poNumbers`). */
  poNumber: string;
  poDate: string;
  specialTerms: string;
  unitPrice: number;
  handoverDate: string;
  shipmentMode: string;
  /** Legacy: last generated PDF before the History box. */
  pdf: IGeneratedPdf | null;
  /** Supplier address edited on this page only; undefined = the factory's address. */
  supplierAddress?: string;
  /** Own Tax text; undefined = the saved default (or the standard text). */
  tax?: string;
  /** Own Legal/Guarantee text; undefined = the saved default (or the standard text). */
  legal?: string;
  /** Edited Terms of payment; undefined = the factory's Payment Term. */
  paymentTerms?: string;
  /** Supplier PO numbers (Sourcing → Orders) shown after "Style-ID /". */
  poNumbers?: string[];
  shippingPort?: string;
  /** Saved quantity edits per `${colorway}|${size}`; missing = Total Order Qty − Total Store Qty. */
  quantities?: Record<string, number>;
  /** Article variants row order (row keys), dragged by the ⋮ handle. */
  variantOrder?: string[];
  /** Article variants cell comments: row key → column key → comment. */
  variantComments?: Record<string, Record<string, ICellComment>>;
  /** ISO 4217 code of the prices; undefined = USD. */
  currency?: string;
  /** Generated, not yet Issued / Approved. */
  draftPdf?: IContractDraft | null;
  history?: IContractPdf[];
}

export const INSPECTION_CHECKS = [
  "Fabric Quality",
  "Sewing Quality",
  "Workmanship",
  "Print/Embroidery",
  "Artwork Placement",
  "Trims",
  "Color/Washing",
  "Ironing/ Cleanliness",
  "Folding/Packaging",
] as const;
export type InspectionCheck = (typeof INSPECTION_CHECKS)[number];
export type CheckResult = "Pass" | "Marginal" | "Fail" | "";

export interface IInspection {
  id: string;
  date: string;
  inspectedBy: string;
  articlePoColor: string;
  productType: "Final Goods" | "Inline" | "Pre-Production";
  branch: string;
  supplier: string;
  colorway: string;
  sizes: string;
  state: "PASSED" | "FAILED" | "PENDING";
  batch: string;
  washTest: string;
  opticalTest: string;
  msmtTest: string;
  checks: Partial<Record<InspectionCheck, CheckResult>>;
  /** Legacy on/off flag — read through `readyOf`, write `ready` too. */
  readyToShip: boolean;
  /** "Green" or "Golden"; light red is shown automatically while a checkpoint failed. */
  ready?: ReadyToShip;
  /** Colorways of the batch that passed FGI; unset = the row's colorway once PASSED. */
  passedColorways?: string[];
  /** Legacy on/off flag — read through `bulkAcceptOf`, write `bulkAccept`. */
  bulkAccepted?: boolean;
  /** "Accepted" (green), "Conditional" (golden, with a comment) or "Rejected" (red); "" = no colour. */
  bulkAccept?: BulkAccept;
  /** Details kept next to a golden Bulk Accept. */
  bulkComment?: ICellComment;
  /** Fault photos; `name` is the fault the inspector typed. */
  images?: IInspectionImage[];
  comment?: string;
  cellComments?: Record<string, ICellComment>;
}

export type BulkAccept = "" | "Accepted" | "Conditional" | "Rejected";
export type ReadyToShip = "" | "Green" | "Golden";

export interface IInspectionImage {
  /** Key of the full-size picture in the IndexedDB image store. */
  id: string;
  thumbnail: string;
  name: string;
}

// ── Issues (customer claims) ───────────────────────────────────────────

export const CLAIM_SUBTYPES = [
  "Claim Folder",
  "Stop Article",
  "Discount",
  "Return to Supplier",
  "Re-furnish",
  "Replenishment",
  "Home Laundry",
  "Ready to rent",
] as const;

export const CLAIM_STATUSES = [
  "Discounted",
  "FOB Hold",
  "Payment adjusted",
  "Claim Dis-agreed",
  "Consideration",
  "Delivery Delay",
  "Product Destroyed",
  "Gift",
  "Solved",
  "Processing",
] as const;

export const CLAIM_CLASSIFICATIONS = [
  "Care label - Data incorrect/incomplete (e.g. material composition, washing instructions)",
  "Fabric/Material - e.g. color, print, spots, weight",
  "Labelling - e.g. hangtags, labels, stickers incorrect/incomplete",
  "Measurement/Fitting Issues",
  "Packing/Transport Issues - e.g. creases, transport damages, carton stickers wrong",
  "Smell - e.g. bad, strong, not identifiable",
  "Trimmings Issues - e.g. button comes off, zipper defects",
  "Workmanship Issues",
  "Restricted Substances Issues",
] as const;

export const CLAIM_DECISIONS = [
  "Accepted - Delivery to customer",
  "Accepted - Return to supplier",
  "Rejected",
  "Pending",
] as const;

/** Designations offered in "Claimed by". */
export const CLAIM_DESIGNATIONS = [
  "Designer",
  "Developer",
  "Merchandiser",
  "Technician",
  "Pattern Maker",
  "Quality Inspector",
  "Sourcing Manager",
  "Branch Manager",
  "Customer Service",
  "Customer",
] as const;

export interface IIssue {
  id: string;
  issue: string;
  owner: string;
  claimSubType: string;
  claimStatus: string;
  productColors: string[];
  sizes: string[];
  pos: string[];
  description: string;
  claimDecision: string;
  claimClassification: string;
  comment: string;
  /** Designation of who raised the claim, e.g. "Designer". */
  claimedBy: string;
  /** Arrival date used until a PO is selected (then each PO's own date). */
  actualTa?: string;
  /** Cell comments keyed by column. */
  cellComments?: Record<string, ICellComment>;
  branch: string;
  supplier: string;
  division: string;
  season: string;
  category: string;
  createdAt: string;
}

// ── Specification: Image data sheet ────────────────────────────────────

export const IMAGE_LABELS = [
  "Main Sketch",
  "Technical Sketch",
  "Detail 01",
  "Detail 02",
  "Detail 03",
  "Detail 04",
  "Detail 05",
  "Front View",
  "Side View",
  "Back View",
  "Website_Front View",
  "Website_Side View",
  "Website_Back View",
  "Website_Stitch View",
  "Website_Technical View 01",
  "Website_Technical View 02",
  "Website_Technical View 03",
  "Website_Video",
  "Promotional Image",
  "Promotional Video",
  "No Name",
] as const;

export interface ILabeledImage {
  src: string;
  label: string;
}

export interface IImageDataSheet {
  id: string;
  name: string;
  description: string;
  phase: "Sample" | "Production";
  state: DocState;
  images: ILabeledImage[];
  modifiedAt: string;
  modifiedBy: string;
}

// ── Specification: BOM ─────────────────────────────────────────────────

export const KEY_MATERIAL_TITLES = [
  "Base Fabric", "Trims", "Back Part", "Back Part Lining", "Webbing", "Border", "Coating", "Collar",
  "Collar/Cuff", "Collar/Cuff/Waistband", "Cuff", "Cuff/Waistband", "Filler", "Fleece", "Fringe",
  "Front Part", "Front Part/Back Part", "Hood", "Gusset", "Insert", "Lace", "Main Lining", "Lining 1",
  "Lining 2", "Lining 3", "Middle Part", "Padding", "Panel", "Panel 1", "Panel 2", "Piping",
  "Piping/Trimming", "Pocket", "Pocket Lining", "Pocket Piping", "Scarf", "Shell Fabric A",
  "Shell Fabric B", "Shell Fabric C", "Shell Fabric D", "Side Part", "Sleeve", "Sleeve Back Part",
  "Sleeve Lining", "Main Yarn", "Yarn A", "Yarn B", "Topside", "Trimming", "Under Collar",
  "Undershirt", "Upper Collar", "Vest", "Waistband", "Waistband Lining", "Yoke", "Cup Interior",
  "Cup exterior", "Fake fur", "Frontpart/Collar", "Frontpart/Sleeve", "Frontpart/Sleeve/collar",
  "Backpart/Collar", "Backpart/Sleeve", "Backpart/Sleeve/Collar", "Belt", "Patch", "Hood Lining",
  "Inner Top Collar", "Lower Part", "Top Part", "Valance", "Sole", "Inside Sole", "Shoulder strap",
  "Bow tie", "Outer Sole", "Code A for SSC", "Code B for SSC", "Yarn C",
] as const;

export const BOM_SECTION_INFO: Record<BomSection, string> = {
  Fabric: "Fabric, Lining",
  Yarn: "Yarn",
  Lining: "Fabric, Lining, Trim",
  Interlining: "Interlining",
  Padding: "Filler, Padding",
  Trim: "Fabric, Lining, Trim",
  Labelling: "Labelling",
  Packing: "Packing",
  Finishing: "Finishing",
  Artwork: "Artwork",
  "Add-Ons": "Add-Ons",
};

export interface IBomPlacement {
  id: string;
  section: BomSection;
  materialClass: string;
  keyMaterial: string;
  materialCode: string;
  materialSource: string;
  supplierRefCode: string;
  description: string;
  compositionText: string;
  weight: string;
  weightUnit: string;
  qty: string;
  commonSize: string;
  sizeUnit: string;
  usage: string;
  /** Material color per garment colorway. */
  colors: Record<string, string>;
  /** Comma list of the BOM colorways this row is used for; "" = all of them. */
  onlyForProductColors: string;
  trackingChange: boolean;
  /** Color for every product color at once. */
  commonColor?: string;
  trackingComments?: string;
  /** Review comments per column key. */
  cellComments?: Record<string, ICellComment>;
}

export interface IBomComposition {
  placementId: string;
  keyMaterial: string;
  compositionText: string;
  color: string;
}

export interface IStyleBom {
  id: string;
  name: string;
  subtype: string;
  description: string;
  colorways: string[];
  revision: number;
  phase: "Sample" | "Production";
  state: DocState;
  careChecked: boolean;
  inspectionRelevant: boolean;
  sections: BomSection[];
  placements: IBomPlacement[];
  careLabelIds: string[];
  compositions: IBomComposition[];
  translations: string[];
  modifiedAt: string;
  /** Who last changed the BOM (shown in the supplier request's data sheet picker). */
  modifiedBy?: string;
  /** Review comments on the BOM list row, per column key. */
  cellComments?: Record<string, ICellComment>;
  /** Review comments on the Care Labels table: care label id → column key. */
  careComments?: Record<string, Record<string, ICellComment>>;
}

// ── Specification: Spec data sheets ────────────────────────────────────

export const SPEC_TYPES = ["Stitching Item", "Wash Test"] as const;
export type SpecType = (typeof SPEC_TYPES)[number];

export interface ISpecItem {
  id: string;
  specItem: string;
  code: string;
  description: string;
  image?: string;
  /** Stitching: Stitch Comment 1–10. */
  comments: string[];
  /** Wash test values. */
  testResult: string;
  before: string;
  after: string;
  requirement: string;
  comment: string;
  compleLength: string;
  seamTwisting: string;
  /** Cell comments, keyed by column key. */
  cellComments?: Record<string, ICellComment>;
}

export interface ISpecSection {
  id: string;
  name: string;
  items: ISpecItem[];
}

export interface ISpecSheet {
  id: string;
  name: string;
  specType: SpecType;
  description: string;
  state: DocState;
  inspectionRelevant: boolean;
  sections: ISpecSection[];
  /** Review comments per column key. */
  cellComments?: Record<string, ICellComment>;
  modifiedAt: string;
  modifiedBy: string;
}

// ── Specification: Size charts ────────────────────────────────────────

/** Life of a style, in order. */
export const PROMOTE_STATUSES = [
  "Concept",
  "Tech Pack(TP) Published",
  "Proto Ex",
  "Proto Comment Published",
  "SMS Ex",
  "Catalogue Published",
  "Production Tech Pack(TP) Published",
  "Free For Production",
  "Free For Branch",
  "Box Ex",
  "Free For Website",
  "Product Launched",
] as const;
export type PromoteStatus = (typeof PROMOTE_STATUSES)[number];

/** Main picture + additional pictures on a style's size chart. */
export const SIZE_CHART_IMAGE_SLOTS = 7;

export interface IStyleSizeChart {
  id: string;
  /** "style number-serial number", e.g. "212632-01". */
  number: string;
  /** Description, comments and revision comment live in here. */
  info: ITemplateInfo;
  inspectionRelevant: boolean;
  sizeRangeId: string;
  /** Size chart template it started from, if any. */
  templateName: string;
  phase: "Sample" | "Production";
  state: DocState;
  revision: number;
  unit: "CM" | "INCH";
  /** One entry per slot; "" = empty. */
  images: string[];
  rows: IMeasurementRow[];
  /** Review comments per list column key. */
  cellComments?: Record<string, ICellComment>;
  modifiedAt: string;
  modifiedBy: string;
  stateModifiedAt: string;
}

// ── SKUs ───────────────────────────────────────────────────────────────

/** One colorway + size variant of a style. */
export interface IStyleSku {
  id: string;
  active: boolean;
  styleSku: string;
  colorway: string;
  size: string;
  totalOrderQty: number;
  variantSample: string;
  variantProduction: string;
  createdAt: string;
  createdBy: string;
  modifiedAt: string;
  modifiedBy: string;
  /** Cell comments keyed by column. */
  cellComments?: Record<string, ICellComment>;
}

// ── Style documents ────────────────────────────────────────────────────

/** "Custom Design" = a customer's design from the website's "Start Designing" → Get Price. */
export const STYLE_DOCUMENT_TYPES = ["Document", "Product Certificate", "Test Report", "Artwork", "Pattern", "Custom Design"] as const;

export interface IStyleDocument {
  id: string;
  name: string;
  documentType: string;
  revision: number;
  revisionCreated: string;
  revisionDescription: string;
  file: { name: string; type: string; size: number };
  /** Table thumbnail; the full-size image is in IndexedDB. */
  image?: string;
  /** Cell comments keyed by column. */
  cellComments?: Record<string, ICellComment>;
}
