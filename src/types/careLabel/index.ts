/**
 * Care label catalog (Product Development → Care Label Info, PDF p.59–60).
 * Used by BOM → Care & Composition. No backend yet.
 */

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

/** Languages a care label text can be given in (client review 1: EU set). */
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
] as const;
export type CareLanguage = (typeof CARE_LANGUAGES)[number];

/** German / English live in their own fields; the rest in `translations`. */
export const EXTRA_CARE_LANGUAGES = CARE_LANGUAGES.filter(
  (l): l is Exclude<CareLanguage, "German" | "English"> =>
    l !== "German" && l !== "English"
);
export type ExtraCareLanguage = (typeof EXTRA_CARE_LANGUAGES)[number];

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
  translations?: Partial<Record<ExtraCareLanguage, string>>;
  /** Uploaded label image (small inline data URL). */
  image?: string;
  active: boolean;
}

export const careLabelLanguages = (label: Pick<ICareLabel, "languages">) =>
  label.languages?.length ? label.languages : DEFAULT_CARE_LANGUAGES;

export interface IGeneralInfo {
  id: string;
  name: string;
  infoType: string;
  purpose: CarePurpose;
  code: string;
}
