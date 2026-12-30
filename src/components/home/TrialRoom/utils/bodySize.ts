import type {
  BodyMeasurements,
  BodyWidths,
  PosePoints,
  SizeChartKind,
  SizeChartRow,
  SizeSuggestion,
} from "@/src/types/tryOn";
import type { IProduct } from "@/src/types/ecommerce/product";

/** Landmarks used for the stature (MediaPipe BlazePose indices). */
const LM = {
  L_EYE: 2,
  R_EYE: 5,
  L_SHOULDER: 11,
  R_SHOULDER: 12,
  L_ELBOW: 13,
  R_ELBOW: 14,
  L_HIP: 23,
  R_HIP: 24,
  L_HEEL: 29,
  R_HEEL: 30,
} as const;

/** Eye height ≈ 93.6 % of stature (adult anthropometry). */
const EYE_HEIGHT_RATIO = 0.936;

/**
 * Girth ÷ front breadth. A torso is rounder-than-rectangle, flatter-than-
 * circle; these ratios come from adult anthropometric averages and include
 * light clothing.
 */
export const GIRTH_RATIO = { chest: 3.05, waist: 2.9, hip: 2.85 } as const;

/** Min angle of each upper arm away from the torso so the chest edge is visible. */
const ARMS_AWAY_DEG = 20;

export const HEIGHT_RANGE_CM = { min: 120, max: 220 } as const;

export type MeasureState = "need-height" | "full-body" | "arms-away" | "measuring" | "done";

const visible = (pose: PosePoints, i: number, w: number, h: number, min = 0.5) => {
  const p = pose[i];
  return !!p && p.visibility >= min && p.x >= 0 && p.x < w && p.y >= 0 && p.y < h - 1;
};

/** Stature in pixels from eye line to heels; null unless head and both heels are in frame. */
export function statureInPixels(pose: PosePoints, w: number, h: number): number | null {
  const need = [LM.L_EYE, LM.R_EYE, LM.L_HEEL, LM.R_HEEL];
  if (!need.every((i) => visible(pose, i, w, h))) return null;
  const eyeY = (pose[LM.L_EYE].y + pose[LM.R_EYE].y) / 2;
  const heelY = (pose[LM.L_HEEL].y + pose[LM.R_HEEL].y) / 2;
  const px = (heelY - eyeY) / EYE_HEIGHT_RATIO;
  return px > 0 ? px : null;
}

/** Angle (deg) between an upper arm and the torso line. */
function armAngle(pose: PosePoints, sh: number, elbow: number, hip: number): number {
  const ax = pose[elbow].x - pose[sh].x;
  const ay = pose[elbow].y - pose[sh].y;
  const tx = pose[hip].x - pose[sh].x;
  const ty = pose[hip].y - pose[sh].y;
  const cos = (ax * tx + ay * ty) / (Math.hypot(ax, ay) * Math.hypot(tx, ty) || 1);
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
}

/** Both upper arms held a little away from the body (else the chest edge is hidden). */
export function armsAway(pose: PosePoints): boolean {
  return (
    armAngle(pose, LM.L_SHOULDER, LM.L_ELBOW, LM.L_HIP) >= ARMS_AWAY_DEG &&
    armAngle(pose, LM.R_SHOULDER, LM.R_ELBOW, LM.R_HIP) >= ARMS_AWAY_DEG
  );
}

/**
 * Girths in cm for one frame: the user's height sets the scale (cm per
 * pixel), the silhouette widths give the front breadths. null when the
 * body is not fully visible or a width is missing.
 */
export function measureBody(
  pose: PosePoints,
  widths: Partial<BodyWidths>,
  w: number,
  h: number,
  heightCm: number
): BodyMeasurements | null {
  const stature = statureInPixels(pose, w, h);
  const { chestL, chestR, waistL, waistR, hipL, hipR } = widths;
  if (!stature || !chestL || !chestR || !waistL || !waistR || !hipL || !hipR) return null;
  const cm = heightCm / stature;
  const round = (v: number) => Math.round(v * 10) / 10;
  return {
    heightCm,
    chestCm: round((chestL + chestR) * cm * GIRTH_RATIO.chest),
    waistCm: round((waistL + waistR) * cm * GIRTH_RATIO.waist),
    hipCm: round((hipL + hipR) * cm * GIRTH_RATIO.hip),
  };
}

const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * Collects per-frame measurements and locks the median once enough good
 * frames are in, so one noisy mask does not change the size.
 */
export class BodySizeEstimator {
  samples: BodyMeasurements[] = [];
  result: BodyMeasurements | null = null;
  needed: number;

  constructor(needed = 30) {
    this.needed = needed;
  }

  /** Returns the locked result once there are enough samples. */
  add(m: BodyMeasurements): BodyMeasurements | null {
    if (this.result) return this.result;
    this.samples.push(m);
    if (this.samples.length >= this.needed) {
      const pick = (k: "chestCm" | "waistCm" | "hipCm") =>
        Math.round(median(this.samples.map((s) => s[k])));
      this.result = { heightCm: m.heightCm, chestCm: pick("chestCm"), waistCm: pick("waistCm"), hipCm: pick("hipCm") };
    }
    return this.result;
  }

  get progress(): number {
    return this.result ? 1 : Math.min(1, this.samples.length / this.needed);
  }

  reset() {
    this.samples = [];
    this.result = null;
  }
}

/** Standard international body charts (girths in cm, [min, max)). */
export const SIZE_CHARTS: Record<SizeChartKind, SizeChartRow[]> = {
  men: [
    { size: "XS", chest: [0, 88], waist: [0, 76] },
    { size: "S", chest: [88, 96], waist: [76, 84] },
    { size: "M", chest: [96, 104], waist: [84, 92] },
    { size: "L", chest: [104, 112], waist: [92, 100] },
    { size: "XL", chest: [112, 124], waist: [100, 112] },
    { size: "XXL", chest: [124, Infinity], waist: [112, Infinity] },
  ],
  women: [
    { size: "XS", chest: [0, 82], waist: [0, 66], hip: [0, 90] },
    { size: "S", chest: [82, 86], waist: [66, 70], hip: [90, 94] },
    { size: "M", chest: [86, 92], waist: [70, 76], hip: [94, 100] },
    { size: "L", chest: [92, 98], waist: [76, 82], hip: [100, 106] },
    { size: "XL", chest: [98, 106], waist: [82, 90], hip: [106, 114] },
    { size: "XXL", chest: [106, Infinity], waist: [90, Infinity], hip: [114, Infinity] },
  ],
};

const rowIndex = (rows: SizeChartRow[], key: "chest" | "waist" | "hip", value: number) => {
  const i = rows.findIndex((r) => r[key] && value < r[key]![1]);
  return i < 0 ? rows.length - 1 : i;
};

/** Chart row that fits every measurement (the largest one any girth needs). */
export function chartSize(m: BodyMeasurements, kind: SizeChartKind): string {
  const rows = SIZE_CHARTS[kind];
  const keys: ("chest" | "waist" | "hip")[] = kind === "women" ? ["chest", "waist", "hip"] : ["chest", "waist"];
  const value = { chest: m.chestCm, waist: m.waistCm, hip: m.hipCm };
  return rows[Math.max(...keys.map((k) => rowIndex(rows, k, value[k])))].size;
}

/** Chart for a product by its category; null = no chart (kids, unknown). */
export function chartKindOf(product: IProduct): SizeChartKind | null {
  const name = `${product.category?.slug ?? ""} ${product.category?.name ?? ""}`.toLowerCase();
  if (/kid|child|baby/.test(name)) return null;
  if (/women|ladies|female/.test(name)) return "women";
  return "men"; // men's and unisex/streetwear use men's sizing
}

/** Sizes the product is offered in, in chart order when they are chart sizes. */
export function productSizes(product: IProduct): string[] {
  const fromVariants = product.variants.flatMap((v) =>
    v.attributes.filter((a) => a.name.toLowerCase() === "size").map((a) => a.value)
  );
  const fromAttributes = product.attributes
    .filter((a) => a.name.toLowerCase() === "size")
    .map((a) => a.value);
  const unique = [...new Set([...fromVariants, ...fromAttributes])];
  const order = SIZE_CHARTS.men.map((r) => r.size);
  const rank = (s: string) => {
    const i = order.indexOf(s.toUpperCase());
    return i < 0 ? order.length : i;
  };
  return unique.sort((a, b) => rank(a) - rank(b));
}

/**
 * Size to pre-select for `product`: the chart size when offered, else the
 * next bigger offered size (a little loose beats too tight), else the
 * biggest one. null when the product has no chart or no sizes.
 */
export function suggestSize(m: BodyMeasurements, product: IProduct): SizeSuggestion | null {
  const kind = chartKindOf(product);
  const sizes = productSizes(product);
  if (!kind || sizes.length === 0) return null;
  const order = SIZE_CHARTS[kind].map((r) => r.size);
  const wanted = chartSize(m, kind);
  const wantedRank = order.indexOf(wanted);
  const offered = sizes.filter((s) => order.includes(s.toUpperCase()));
  if (offered.length === 0) return null;
  const exact = offered.find((s) => s.toUpperCase() === wanted);
  if (exact) return { size: exact, chartSize: wanted, exact: true, chart: kind };
  const bigger = offered.find((s) => order.indexOf(s.toUpperCase()) > wantedRank);
  return { size: bigger ?? offered[offered.length - 1], chartSize: wanted, exact: false, chart: kind };
}

/** Height entered as feet + inches → cm. */
export const feetToCm = (feet: number, inches: number) => Math.round((feet * 12 + inches) * 2.54);
