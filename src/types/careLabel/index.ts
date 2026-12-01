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
  active: boolean;
}

export interface IGeneralInfo {
  id: string;
  name: string;
  infoType: string;
  purpose: CarePurpose;
  code: string;
}
