/**
 * "Start Designing" on Custom-Teamwear products (client review 30.12.2026).
 * Positions and sizes are fractions of the picture's width, so a design keeps
 * its place at every screen size.
 */

export type TextShape = "straight" | "arch" | "bridge";
export type TextAlign = "left" | "center" | "right";

interface DesignBox {
  id: string;
  /** Index of the product picture (front, side, back …) the element is on. */
  view: number;
  /** Centre, as a fraction of the picture width. */
  x: number;
  y: number;
  rotation: number;
  flipX: boolean;
  flipY: boolean;
}

export interface DesignImage extends DesignBox {
  kind: "image";
  /** Picture as shown (after background removal / colour edits). */
  src: string;
  /** Picture as uploaded — "Reset To Original" goes back to it. */
  original: string;
  name: string;
  w: number;
  h: number;
  /** Whole picture in one colour ("" = off). */
  oneColor: string;
  removeBg: boolean;
  /** Cut off each side, % of the picture: top, right, bottom, left. */
  crop: [number, number, number, number];
}

export interface DesignText extends DesignBox {
  kind: "text";
  text: string;
  font: string;
  color: string;
  outline: string;
  outlineWidth: number;
  shape: TextShape;
  align: TextAlign;
  /** Letter height, fraction of the picture width. */
  size: number;
  /** Lines of the Names & Numbers tool. */
  role?: "name" | "number";
}

export type DesignElement = DesignImage | DesignText;

/** Panel shown beside the picture while designing. */
export type DesignPanel = "upload" | "artwork" | "text" | "names" | null;

export interface NamesNumbersSetup {
  names: boolean;
  numbers: boolean;
  side: "Front" | "Back";
  nameHeight: number;
  numberHeight: number;
  color: string;
}

/** A design saved for one product. */
export interface SavedDesign {
  elements: DesignElement[];
  colorId: string;
  savedAt: string;
}
