/**
 * Material sub-records shown on the material detail page
 * (Product Development → Material → <code>). No backend yet — they are
 * stored on the material record in localStorage.
 */

export const COLORED_MATERIAL_STATUSES = [
  "New",
  "In Development",
  "Approved",
  "Dropped",
] as const;
export type ColoredMaterialStatus = (typeof COLORED_MATERIAL_STATUSES)[number];

export const COLORED_MATERIAL_STANDARDS = ["PANTONE", "RAL", "NCS", "CUSTOM"] as const;

/** One colour version of a material, e.g. "cw1: Dark silver". */
export interface IColoredMaterial {
  id: string;
  name: string;
  /** Small inline thumbnail (data URL). */
  image?: string;
  printDesign: string;
  colorSpecification: string;
  description: string;
  pantone: string;
  colorStandard: string;
  status: ColoredMaterialStatus;
  active: boolean;
  createdAt: string;
  createdBy: string;
  modifiedAt: string;
  modifiedBy: string;
}

/** A size the material is available in, e.g. "#3"; listed by sort order. */
export interface IMaterialSize {
  id: string;
  size: string;
  sortOrder: number;
  createdAt: string;
  createdBy: string;
}

/** Until a real auth session provides the user. */
export const MATERIAL_EDITOR_NAME = "System";
