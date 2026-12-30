/** One MediaPipe pose landmark in pixel coordinates of its image/frame. */
export interface PosePoint {
  x: number;
  y: number;
  /** 0..1 — how sure the model is the point is visible. */
  visibility: number;
}

/** 33 MediaPipe BlazePose landmarks (index = PoseIndex). */
export type PosePoints = PosePoint[];

/**
 * Measured silhouette widths in pixels (distance from the body line to the
 * edge of the garment / body). L/R = the person's left/right.
 */
export interface BodyWidths {
  chestL: number;
  chestR: number;
  waistL: number;
  waistR: number;
  hipL: number;
  hipR: number;
  kneeL: number;
  kneeR: number;
  ankleL: number;
  ankleR: number;
  bicepL: number;
  bicepR: number;
  elbowL: number;
  elbowR: number;
  cuffL: number;
  cuffR: number;
}

/** Garment cut out of a product photo + the pose of the model wearing it. */
export interface GarmentSource {
  /** Product photo with the background made transparent. */
  canvas: HTMLCanvasElement;
  pose: PosePoints;
  /** Garment edges measured on the cut-out (missing = mesh defaults). */
  widths: Partial<BodyWidths>;
}

export type TryOnStatus =
  | "idle"
  | "loading"
  | "running"
  | "no-person"
  | "error";

/** Body girths estimated from the live camera (cm). */
export interface BodyMeasurements {
  heightCm: number;
  chestCm: number;
  waistCm: number;
  hipCm: number;
}

export type SizeChartKind = "men" | "women";

/** One row of a body-measurement size chart: [min, max) girths in cm. */
export interface SizeChartRow {
  size: string;
  chest: [number, number];
  waist: [number, number];
  /** Only used where the chart defines it (women). */
  hip?: [number, number];
}

export interface SizeSuggestion {
  /** Size to pre-select, one of the product's own sizes. */
  size: string;
  /** The size the body matched on the chart (may differ when not stocked). */
  chartSize: string;
  /** false when the matching size is not offered and the nearest one was taken. */
  exact: boolean;
  chart: SizeChartKind;
}
