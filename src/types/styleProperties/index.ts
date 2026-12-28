import { ICellComment } from "@/src/types/common/cellComment";
import { MilestoneDates } from "@/src/types/playbook";
import { PromoteStatus } from "@/src/types/styleWorkspace";

/**
 * Properties page of a style (spec "Style Properties.pdf", 12.12.26).
 * No backend yet — shapes are what the UI stores locally and what an API
 * should return later.
 */

// ── Money ──────────────────────────────────────────────────────────────

/** `usd` = approximate value of one unit in US dollars, used for the PPR only. */
export const MONEY_CURRENCIES = [
  { code: "USD", symbol: "$", usd: 1 },
  { code: "EUR", symbol: "€", usd: 1.08 },
  { code: "BDT", symbol: "৳", usd: 0.0082 },
  { code: "GBP", symbol: "£", usd: 1.27 },
  { code: "CNY", symbol: "¥", usd: 0.14 },
  { code: "INR", symbol: "₹", usd: 0.012 },
  { code: "PKR", symbol: "Rs", usd: 0.0036 },
  { code: "TRY", symbol: "₺", usd: 0.03 },
] as const;
export type MoneyCurrency = (typeof MONEY_CURRENCIES)[number]["code"];

export interface IMoney {
  /** As typed, e.g. "14.99"; "" = empty. */
  amount: string;
  currency: MoneyCurrency;
}

// ── Pictures ───────────────────────────────────────────────────────────

export interface IStyleMedia {
  id: string;
  kind: "image" | "video";
  /** Picture (URL or data URL). Videos are kept in the IndexedDB image store under `id`. */
  src: string;
  /** One of IMAGE_LABELS; "" or "No Name" keeps it out of Specification → Image. */
  label: string;
}

/** One image box; a style usually has one per colorway. */
export interface IStyleImageSet {
  id: string;
  media: IStyleMedia[];
  defaultId: string;
  /** Sale percent shown on the website; "" or "0" = none. */
  discount: string;
  /** One of the style's active colorways. */
  colorway: string;
}

// ── Place in the shop's category tree ──────────────────────────────────

/**
 * A pick in the live category tree (Product Classification), kept by id so a
 * renamed category shows its new name; `name` is only the fallback.
 */
export interface IClassificationPick {
  id: string;
  name: string;
  /** The pick one level up it hangs under ("" for the top level). */
  parentId: string;
}

/** Marketing Info rows picked from the category tree (client review 27.12.2026). */
export const PICK_ROWS = [
  "teamwear",
  "teamwearSub",
  "rent",
  "rentSub",
  "presentationParent",
  "presentationCategory",
  "presentationSub",
] as const;
export type PickRow = (typeof PICK_ROWS)[number];

/** Group → Parent Category → Segment → Category → Sub Category. */
export interface IClassificationStep {
  id: string;
  name: string;
  position: number;
}

// ── Properties ─────────────────────────────────────────────────────────

export interface IDetailAnswer {
  id: string;
  question: string;
  answer: string;
  /** Highlight color; "" = none. */
  color: string;
}

export interface IStyleProperties {
  classification: IClassificationStep[];
  collection: string;
  promotionalMonth: string;
  timeSchedule: string;
  /**
   * Milestone dates changed for this style only; the rest follow the
   * Development Playbook schedule (which itself never changes from here).
   */
  scheduleDates: Partial<MilestoneDates>;
  /** Time Schedule "Approve" (green): its dates can't be changed until it is clicked again. */
  scheduleApproved?: boolean;
  category: string;
  department: string;
  fit: string;
  specialComment: string;
  generalComment: string;
  sizeChartTemplate: string;
  sizeRangeId: string;
  /** Sizes of this style only; null = every size of its range. */
  sizes: string[] | null;
  protoQuantity: string;
  smsQuantity: string;

  assignedBranch: string;
  supplier: string;
  copiedFrom: string;
  active: boolean;
  cancellationReason: string;
  dataLocked: boolean;
  autoProtoRequest: boolean;
  autoSmsRequest: boolean;
  autoFfpRequest: boolean;
  packingCode: string;
  packingComment: string;
  transportMode: string;
  sustainability: boolean;
  fob: IMoney;
  retailPrice: IMoney;
  virtualTrial: boolean;

  handfeel: string;
  fabricStability: string;
  details: IDetailAnswer[];
  variations: string[];
  betterTogether: string[];
  recommendations: string[];
  /** Names of the Custom-Teamwear categories (kept in step with `picks.teamwear`). */
  customTeamwear: string;
  /** Names of the Rent-a-Dress categories (kept in step with `picks.rent`). */
  rentADress: string;
  /** Category-tree picks of the Marketing Info rows; missing on older styles. */
  picks?: Partial<Record<PickRow, IClassificationPick[]>>;
  goldenDraw: boolean;
  promotionalHeader: string;
  designedIn: string;
  address: string;

  imageSets: IStyleImageSet[];

  /** Workflow buttons that stay pressed. */
  cancelled: boolean;
  transferring: boolean;
  approved: boolean;
  /** Supplier requests made by "Auto … Request", so they are made only once. */
  autoRequests: { proto?: string; sms?: string };

  /** Cell comments keyed by property. */
  cellComments: Record<string, ICellComment>;
}

// ── Website ────────────────────────────────────────────────────────────

export interface IPublishedColor {
  code: string;
  /** Marketing name. */
  label: string;
  /** Colorway number, e.g. "5525" (styles published before this was kept lack it). */
  colorway?: string;
  /** Picture URLs; a video is "video:<id>" (kept in the IndexedDB image store). */
  media: string[];
  discount: number;
}

/** What the website shows of a style once it is "Product Launched". */
/** Care label texts of a style in one language. */
export interface ICareInLanguage {
  language: string;
  /** e.g. "Any bleach allowed · Do not bleach · Hand wash warm water" */
  text: string;
}

/** Website "Collection" filter, in its default order. */
export const WEBSITE_COLLECTIONS = ["NOOS", "Monthly/Main Collection", "Special Collection"] as const;
export type WebsiteCollection = (typeof WEBSITE_COLLECTIONS)[number];

export interface IPublishedStyle {
  number: string;
  slug: string;
  title: string;
  status: PromoteStatus;
  /** In euro, before the colorway's discount. */
  price: number;
  fit: string;
  sizes: string[];
  colors: IPublishedColor[];
  sustainable: boolean;
  virtualTrial: boolean;
  goldenDraw: boolean;
  promotionalHeader: string;
  customTeamwear: string[];
  rentADress: string[];
  classificationIds: string[];
  /**
   * "Catalogue Published" up to "Free For Production": shown only in "Bulk
   * order for wholesale Business", where team orders become Supplier POs.
   */
  bulkOrder?: boolean;
  /** From the style's Time Schedule; the bulk-order pages filter and sort by it. */
  collection?: WebsiteCollection;
  /** Category-tree picks by id: which website pages show the style. */
  pageIds?: {
    /** Product Presentation rows are picked: they decide the pages, not the Classification. */
    presented: boolean;
    /** Parent categories with no category picked under them. */
    parents: string[];
    categories: string[];
    subCategories: string[];
  };
  material: { label: string; value: string }[];
  details: IDetailAnswer[];
  careLabelPrint: { label: string; value: string }[];
  /** "Care Instructions": one paragraph per language picked in the BOMs. */
  careInstructions?: ICareInLanguage[];
  variations: string[];
  betterTogether: string[];
  recommendations: string[];
}
