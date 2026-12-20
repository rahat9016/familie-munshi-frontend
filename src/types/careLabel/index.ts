/**
 * Care label catalog (Product Development → Care Label Info, PDF p.59–60).
 * Used by BOM → Care & Composition. No backend yet.
 */

import { ICellComment } from "../common/cellComment";

export const CARE_TYPES = [
  "Wash",
  "Bleach",
  "Dry",
  "Iron",
  "Dry Clean",
  "Wash Text",
  "Dry Text",
  "Iron Text",
  "Dry Clean Text",
  "Special Care Label",
] as const;
export type CareType = (typeof CARE_TYPES)[number];

export const CARE_PURPOSES = ["Text", "Icon"] as const;
export type CarePurpose = (typeof CARE_PURPOSES)[number];

/**
 * Languages offered as chips: EU set (review 1) + the 20.12.2026 additions.
 * Any other world language can be added with "+" (saved as a custom language).
 */
export const CARE_LANGUAGES = [
  "German",
  "English",
  "French",
  "Italian",
  "Spanish",
  "Dutch",
  "Polish",
  "Czech",
  "Danish",
  "Swedish",
  "Arabic",
  "Latin",
  "Korean",
  "Chinese",
  "Japanese",
  "Mandarin",
  "Swiss",
  "Russian",
  "Hindi",
  "Urdu",
  "Bangla",
  "Parsi",
  "Malay",
] as const;
/** A language name, e.g. "German" — chips plus any added with "+". */
export type CareLanguage = string;

/** German / English live in their own fields; the rest in `translations`. */
export const isExtraCareLanguage = (lang: string) => lang !== "German" && lang !== "English";

export const DEFAULT_CARE_LANGUAGES: CareLanguage[] = ["German", "English"];

export interface ICareLabel {
  id: string;
  /** e.g. "Do not bleach" */
  name: string;
  careType: CareType;
  purpose: CarePurpose;
  code: string;
  /** Icon variant drawn by CareSymbol, e.g. "30", "no", "mild". */
  symbol: string;
  german: string;
  english: string;
  /** Picked languages; missing on older records = German + English. */
  languages?: CareLanguage[];
  /** Text per extra language, keyed by language name ("French", "Bangla" …). */
  translations?: Record<string, string>;
  /** Uploaded label image (small inline data URL). */
  image?: string;
  active: boolean;
  modifiedAt?: string;
  /** Per-cell comments in the Care Info grid, keyed by column. */
  cellComments?: Record<string, ICellComment>;
}

/** The label's text in one language ("" when it has none). */
export const careTextIn = (label: ICareLabel, language: string): string => {
  const lang = language.trim().toLowerCase();
  if (lang === "english") return label.english || label.name;
  if (lang === "german") return label.german;
  const key = Object.keys(label.translations ?? {}).find((k) => k.toLowerCase() === lang);
  return key ? (label.translations?.[key] ?? "") : "";
};

export const careLabelLanguages = (label: Pick<ICareLabel, "languages">) =>
  label.languages?.length ? label.languages : DEFAULT_CARE_LANGUAGES;

export interface IGeneralInfo {
  id: string;
  name: string;
  infoType: string;
  purpose: CarePurpose;
  code: string;
  modifiedAt?: string;
  cellComments?: Record<string, ICellComment>;
}
