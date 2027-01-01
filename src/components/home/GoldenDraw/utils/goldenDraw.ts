/**
 * Golden Draw wheel (client review 31.12.2026). The prize is drawn with fixed
 * odds first; the wheel is then animated to stop on a segment of that value,
 * so how hard it is flicked never changes the chance.
 */

/** Segments clockwise from 12 o'clock (discount %). */
export const SEGMENTS = [20, 0, 50, 10, 0, 60, 90, 10, 0, 30, 0, 40, 20, 10, 70, 0, 80, 30] as const;

export const SEGMENT_DEG = 360 / SEGMENTS.length;

/** Chance (%) of each discount value; sums to 100. */
export const ODDS: Record<number, number> = {
  0: 30,
  10: 30,
  20: 20,
  30: 12,
  40: 5,
  50: 2,
  60: 0.25,
  70: 0.25,
  80: 0.25,
  90: 0.25,
};

/** The pointer (jaw) sits at 9 o'clock: 270° clockwise from the top. */
export const POINTER_DEG = 270;

export const ATTEMPTS_PER_DAY = 3;
export const CODE_VALID_MS = 24 * 60 * 60 * 1000;

/** Weighted pick of a discount value; `rand` in [0, 1). */
export function drawPrize(rand: number): number {
  const total = Object.values(ODDS).reduce((a, b) => a + b, 0);
  let x = rand * total;
  for (const [value, weight] of Object.entries(ODDS)) {
    if ((x -= weight) < 0) return Number(value);
  }
  return 0;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Segment index under the pointer for a wheel rotated `rotation`° clockwise. */
export const segmentAt = (rotation: number) => Math.floor(mod(POINTER_DEG - rotation, 360) / SEGMENT_DEG);

/**
 * Final rotation that lands `prize` under the pointer: at least `turns`
 * full turns in the flick's direction from `current`. `rand2`/`rand3` pick
 * the segment (when the value repeats) and the spot inside it.
 */
export function targetRotation(current: number, prize: number, direction: 1 | -1, turns: number, rand2: number, rand3: number) {
  const indexes = SEGMENTS.map((v, i) => (v === prize ? i : -1)).filter((i) => i >= 0);
  const index = indexes[Math.min(indexes.length - 1, Math.floor(rand2 * indexes.length))];
  // Keep clear of the segment borders so the pointer is never ambiguous.
  const inside = SEGMENT_DEG * (0.2 + 0.6 * rand3);
  const wanted = mod(POINTER_DEG - (index * SEGMENT_DEG + inside), 360);
  const base = mod(current, 360);
  let delta = mod(wanted - base, 360);
  if (direction < 0) delta -= 360;
  return current + delta + direction * turns * 360;
}

/** Local calendar day "2027-01-01": attempts start again every day. */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";

/** "FMMEJR#001": FM + 4 capital letters + # + running number. */
export function makeCode(sequence: number, rand: () => number = Math.random) {
  const letters = Array.from({ length: 4 }, () => LETTERS[Math.floor(rand() * LETTERS.length)]).join("");
  return `FM${letters}#${String(sequence).padStart(3, "0")}`;
}

export const normalizeCode = (code: string) => code.trim().toUpperCase().replace(/\s+/g, "");

export interface GoldenCode {
  code: string;
  percent: number;
  winner: string;
  createdAt: string;
  expiresAt: string;
  /** Set once an order paid with it. */
  redeemedAt?: string;
}

export type CodeCheck =
  | { ok: true; percent: number }
  | { ok: false; reason: "unknown" | "expired" | "used" };

/** Is `code` a Golden Draw code that can still be used at `now`? */
export function checkCode(codes: GoldenCode[], code: string, now = Date.now()): CodeCheck {
  const found = codes.find((c) => c.code === normalizeCode(code));
  if (!found) return { ok: false, reason: "unknown" };
  if (found.redeemedAt) return { ok: false, reason: "used" };
  if (Date.parse(found.expiresAt) <= now) return { ok: false, reason: "expired" };
  return { ok: true, percent: found.percent };
}

/** "23h 59m" left. */
export function timeLeft(expiresAt: string, now = Date.now()) {
  const ms = Math.max(0, Date.parse(expiresAt) - now);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${h}h ${String(m).padStart(2, "0")}m`;
}
