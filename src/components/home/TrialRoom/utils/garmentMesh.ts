import type { BodyWidths, PosePoint, PosePoints } from "@/src/types/tryOn";

/** BlazePose landmark indices used by the try-on mesh. */
export const POSE = {
  L_SHOULDER: 11,
  R_SHOULDER: 12,
  L_ELBOW: 13,
  R_ELBOW: 14,
  L_WRIST: 15,
  R_WRIST: 16,
  L_HIP: 23,
  R_HIP: 24,
  L_KNEE: 25,
  R_KNEE: 26,
  L_ANKLE: 27,
  R_ANKLE: 28,
} as const;

export interface Vec {
  x: number;
  y: number;
}

/** Four corners; the same piece in the source and the camera pose. */
export type Tri = [Vec, Vec, Vec];

/** One mesh triangle; the same triangle in the source and the camera pose. */
export interface MeshTriangle {
  /** Body part, for debugging and draw order. */
  part: "legs" | "torso" | "arm";
  tri: Tri;
}

/** Canvas 2D affine (setTransform order): x' = a·x + c·y + e, y' = b·x + d·y + f. */
export interface Affine {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

const add = (p: Vec, q: Vec): Vec => ({ x: p.x + q.x, y: p.y + q.y });
const sub = (p: Vec, q: Vec): Vec => ({ x: p.x - q.x, y: p.y - q.y });
const mul = (p: Vec, k: number): Vec => ({ x: p.x * k, y: p.y * k });
const mid = (p: Vec, q: Vec): Vec => mul(add(p, q), 0.5);
const dot = (p: Vec, q: Vec) => p.x * q.x + p.y * q.y;
const len = (p: Vec) => Math.hypot(p.x, p.y);
const unit = (p: Vec): Vec => {
  const l = len(p);
  return l > 1e-6 ? mul(p, 1 / l) : { x: 1, y: 0 };
};
const perp = (p: Vec): Vec => ({ x: -p.y, y: p.x });
/** Point at fraction t of the way from a to b. */
const toward = (a: Vec, b: Vec, t: number): Vec => add(a, mul(sub(b, a), t));
/** `n` flipped if needed so it points the same way as `ref`. */
const align = (n: Vec, ref: Vec): Vec => (dot(n, ref) < 0 ? mul(n, -1) : n);

/** Mesh geometry, as a fraction of shoulder width. */
export const MESH = {
  /** Collar corners: beyond / above the shoulder joints. */
  collarSide: 0.04,
  torsoTop: 0.26,
  /** Above the shoulder line the garment fades out between these heights
   *  (collar kept, model's neck/chin dropped, no hard cut). */
  neckFadeStart: 0.05,
  neckFadeEnd: 0.24,
  /** Outer shoulder cap: shared by torso and upper arm. */
  capSide: 0.2,
  capUp: 0.06,
  /** Armpit: on the torso side, shared by torso and upper arm. */
  armpitSide: 0.02,
  armpitDown: 0.38,
  /** Fabric beyond the hip joints (they sit inside the body). */
  hipSide: 0.12,
  /** Half sleeve width at the elbow and at the cuff. */
  elbowHalfWidth: 0.15,
  cuffHalfWidth: 0.12,
  /** Forearm length kept (0..1 elbow→wrist); the rest is the hand. */
  forearmReach: 0.85,
  /** Skirt / trouser width beyond the knees and ankles. */
  legSide: 0.32,
} as const;

const quad = (part: MeshTriangle["part"], a: Vec, b: Vec, c: Vec, d: Vec): MeshTriangle[] => [
  { part, tri: [a, b, c] },
  { part, tri: [a, c, d] },
];

/** Shared geometry of a pose: used both to measure widths and to build the mesh. */
interface BodyFrame {
  s: number;
  across: Vec;
  up: Vec;
  hipAcross: Vec;
  waistAcross: Vec;
  lSh: Vec;
  rSh: Vec;
  chestCentre: Vec;
  waistCentre: Vec;
  hipCentre: Vec;
  /** Half the distance between the hip joints. */
  hipHalf: number;
  knee: { L: Vec; R: Vec };
  ankle: { L: Vec; R: Vec };
  arm: {
    L: { sh: Vec; bicep: Vec; elbow: Vec; cuff: Vec; wrist: Vec; nUpper: Vec; nElbow: Vec; nFore: Vec };
    R: { sh: Vec; bicep: Vec; elbow: Vec; cuff: Vec; wrist: Vec; nUpper: Vec; nElbow: Vec; nFore: Vec };
  };
}

function bodyFrame(pose: PosePoints): BodyFrame {
  const p = (i: number): Vec => pose[i];
  const lSh = p(POSE.L_SHOULDER);
  const rSh = p(POSE.R_SHOULDER);
  const lHip = p(POSE.L_HIP);
  const rHip = p(POSE.R_HIP);
  const s = Math.max(len(sub(lSh, rSh)), 1);
  const across = unit(sub(lSh, rSh)); // person's right → left
  const up = unit(sub(mid(lSh, rSh), mid(lHip, rHip)));
  const hipAcross = unit(sub(lHip, rHip));
  const chestCentre = add(mid(lSh, rSh), mul(up, -MESH.armpitDown * s));
  const hipCentre = mid(lHip, rHip);

  const arm = (sh: Vec, elbow: Vec, wrist: Vec, side: number) => {
    const cuff = toward(elbow, wrist, MESH.forearmReach);
    const outward = mul(across, side);
    const nUpper = align(perp(unit(sub(elbow, sh))), outward);
    const nFore = align(perp(unit(sub(cuff, elbow))), nUpper);
    const sum = add(nUpper, nFore);
    return { sh, bicep: mid(sh, elbow), elbow, cuff, wrist, nUpper, nElbow: len(sum) > 1e-3 ? unit(sum) : nUpper, nFore };
  };

  return {
    s,
    across,
    up,
    hipAcross,
    waistAcross: unit(add(across, hipAcross)),
    lSh,
    rSh,
    chestCentre,
    waistCentre: mid(chestCentre, hipCentre),
    hipCentre,
    hipHalf: len(sub(lHip, rHip)) / 2,
    knee: { L: p(POSE.L_KNEE), R: p(POSE.R_KNEE) },
    ankle: { L: p(POSE.L_ANKLE), R: p(POSE.R_ANKLE) },
    arm: {
      L: arm(lSh, p(POSE.L_ELBOW), p(POSE.L_WRIST), 1),
      R: arm(rSh, p(POSE.R_ELBOW), p(POSE.R_WRIST), -1),
    },
  };
}

/** Widths when nothing could be measured (fractions of shoulder width). */
function defaultWidths(f: BodyFrame): BodyWidths {
  const s = f.s;
  return {
    chestL: (0.5 + MESH.armpitSide) * s,
    chestR: (0.5 + MESH.armpitSide) * s,
    waistL: 0.46 * s,
    waistR: 0.46 * s,
    hipL: f.hipHalf + MESH.hipSide * s,
    hipR: f.hipHalf + MESH.hipSide * s,
    kneeL: MESH.legSide * s,
    kneeR: MESH.legSide * s,
    ankleL: MESH.legSide * s,
    ankleR: MESH.legSide * s,
    bicepL: MESH.elbowHalfWidth * 1.1 * s,
    bicepR: MESH.elbowHalfWidth * 1.1 * s,
    elbowL: MESH.elbowHalfWidth * s,
    elbowR: MESH.elbowHalfWidth * s,
    cuffL: MESH.cuffHalfWidth * s,
    cuffR: MESH.cuffHalfWidth * s,
  };
}

/** Where every width is measured: start point inside the body + outward direction. */
function measureRays(f: BodyFrame): Record<keyof BodyWidths, { from: Vec; dir: Vec }[]> {
  const out = (from: Vec, dir: Vec) => [{ from, dir }];
  /** Sleeve: both sides of the bone; the width is their average. */
  const both = (from: Vec, n: Vec) => [{ from, dir: n }, { from, dir: mul(n, -1) }];
  return {
    chestL: out(f.chestCentre, f.across),
    chestR: out(f.chestCentre, mul(f.across, -1)),
    waistL: out(f.waistCentre, f.waistAcross),
    waistR: out(f.waistCentre, mul(f.waistAcross, -1)),
    hipL: out(f.hipCentre, f.hipAcross),
    hipR: out(f.hipCentre, mul(f.hipAcross, -1)),
    kneeL: out(f.knee.L, f.hipAcross),
    kneeR: out(f.knee.R, mul(f.hipAcross, -1)),
    ankleL: out(f.ankle.L, f.hipAcross),
    ankleR: out(f.ankle.R, mul(f.hipAcross, -1)),
    bicepL: both(f.arm.L.bicep, f.arm.L.nUpper),
    bicepR: both(f.arm.R.bicep, f.arm.R.nUpper),
    elbowL: both(f.arm.L.elbow, f.arm.L.nElbow),
    elbowR: both(f.arm.R.elbow, f.arm.R.nElbow),
    cuffL: both(f.arm.L.cuff, f.arm.L.nFore),
    cuffR: both(f.arm.R.cuff, f.arm.R.nFore),
  };
}

const SLEEVE_KEYS = new Set<keyof BodyWidths>(["bicepL", "bicepR", "elbowL", "elbowR", "cuffL", "cuffR"]);

/** Distance along the ray (from + t·dir, dir unit) to segment a–b; null if they miss. */
function raySegment(from: Vec, dir: Vec, a: Vec, b: Vec): number | null {
  const e = sub(b, a);
  const det = dir.x * -e.y - dir.y * -e.x;
  if (Math.abs(det) < 1e-9) return null;
  const d = sub(a, from);
  const t = (d.x * -e.y - d.y * -e.x) / det;
  const u = (dir.x * d.y - dir.y * d.x) / det;
  return t > 0 && u >= 0 && u <= 1 ? t : null;
}

/** Coverage 0..1 (garment alpha or person mask) at a pixel; 0 outside the image. */
export type MaskSampler = (x: number, y: number) => number;

/**
 * Distance from `from` along `dir` to the silhouette edge (last covered
 * pixel before 3 uncovered steps in a row). null when the start is not on
 * the silhouette (e.g. the body part is off-screen).
 */
export function rayToEdge(sample: MaskSampler, from: Vec, dir: Vec, maxDist: number, step = 2): number | null {
  if (sample(from.x, from.y) < 0.5) return null;
  let last = 0;
  let misses = 0;
  for (let d = step; d <= maxDist; d += step) {
    if (sample(from.x + dir.x * d, from.y + dir.y * d) >= 0.5) {
      last = d;
      misses = 0;
    } else if (++misses >= 3) {
      break;
    }
  }
  return last;
}

/**
 * Silhouette widths of `pose` on a mask: for the product photo the garment
 * alpha, for the camera the person mask. Implausible values (outside
 * 0.6×–2.2× the default) are dropped so one bad ray cannot wreck the fit.
 */
export function measureWidths(pose: PosePoints, sample: MaskSampler): Partial<BodyWidths> {
  const f = bodyFrame(pose);
  const defaults = defaultWidths(f);
  const rays = measureRays(f);
  const result: Partial<BodyWidths> = {};
  (Object.keys(rays) as (keyof BodyWidths)[]).forEach((key) => {
    const sleeve = SLEEVE_KEYS.has(key);
    // Loose sleeves (balloon, bell) can be far wider than the default.
    const maxFactor = sleeve ? 3.5 : 2.2;
    const hits = rays[key]
      .map((r) => {
        let maxDist = defaults[key] * (maxFactor + 0.3);
        if (!sleeve) {
          // Torso and legs: stop before the arm when it hangs against the body,
          // otherwise the sleeve would be counted as torso.
          const arm = f.arm[key.endsWith("L") ? "L" : "R"];
          const armHalf = MESH.elbowHalfWidth * f.s;
          [
            [arm.sh, arm.elbow],
            [arm.elbow, arm.wrist],
          ].forEach(([a, b]) => {
            const t = raySegment(r.from, r.dir, a, b);
            if (t !== null) maxDist = Math.min(maxDist, Math.max(t - armHalf, 0));
          });
        }
        return rayToEdge(sample, r.from, r.dir, maxDist);
      })
      .filter((d): d is number => d !== null);
    if (hits.length !== rays[key].length) return;
    // Sleeve: the side away from the body (the other may run into the torso).
    const width = sleeve ? Math.min(...hits) : hits[0];
    if (width >= defaults[key] * 0.6 && width <= defaults[key] * maxFactor) result[key] = width;
  });
  return result;
}

/**
 * One connected mesh for a pose, in draw order (later on top): legs, torso,
 * arms. Torso and legs share the hip vertices, torso and sleeves the shoulder
 * cap, sleeve parts the bicep and elbow edges, so the warp is continuous. Edge vertices
 * sit at the silhouette `widths` (garment edge in the product photo, body
 * edge in the camera), so the garment covers the body. Head and hands are
 * left out. Built identically for both poses: triangle i maps onto i.
 */
export function buildMesh(pose: PosePoints, widths: Partial<BodyWidths> = {}): MeshTriangle[] {
  const f = bodyFrame(pose);
  const w: BodyWidths = { ...defaultWidths(f), ...widths };
  const { s, across, up, hipAcross, waistAcross } = f;
  // Small overlap past the edge so no sliver of the old clothes shows.
  const grow = 1.04;

  const collar = (sh: Vec, side: number) =>
    add(add(sh, mul(across, side * MESH.collarSide * s)), mul(up, MESH.torsoTop * s));
  const cap = (sh: Vec, side: number) =>
    add(add(sh, mul(across, side * MESH.capSide * s)), mul(up, MESH.capUp * s));
  const pit = (sh: Vec, side: number) =>
    add(add(sh, mul(across, side * MESH.armpitSide * s)), mul(up, -MESH.armpitDown * s));
  const edge = (centre: Vec, dir: Vec, side: number, width: number) => add(centre, mul(dir, side * width * grow));

  const collarL = collar(f.lSh, 1);
  const collarR = collar(f.rSh, -1);
  const capL = cap(f.lSh, 1);
  const capR = cap(f.rSh, -1);
  const chestL = edge(f.chestCentre, across, 1, w.chestL);
  const chestR = edge(f.chestCentre, across, -1, w.chestR);
  const waistL = edge(f.waistCentre, waistAcross, 1, w.waistL);
  const waistR = edge(f.waistCentre, waistAcross, -1, w.waistR);
  const hipL = edge(f.hipCentre, hipAcross, 1, w.hipL);
  const hipR = edge(f.hipCentre, hipAcross, -1, w.hipR);
  const kneeL = edge(f.knee.L, hipAcross, 1, w.kneeL);
  const kneeR = edge(f.knee.R, hipAcross, -1, w.kneeR);
  const ankleL = edge(f.ankle.L, hipAcross, 1, w.ankleL);
  const ankleR = edge(f.ankle.R, hipAcross, -1, w.ankleR);

  // Torso: fan around the body centre over the outline.
  const outline = [collarR, collarL, capL, chestL, waistL, hipL, hipR, waistR, chestR, capR];
  const centre = mid(mid(f.lSh, f.rSh), f.hipCentre);
  const torso: MeshTriangle[] = outline.map((v, i) => ({
    part: "torso",
    tri: [centre, v, outline[(i + 1) % outline.length]],
  }));

  const sleeve = (side: "L" | "R", capV: Vec, pitV: Vec): MeshTriangle[] => {
    const a = f.arm[side];
    const bW = (side === "L" ? w.bicepL : w.bicepR) * grow;
    const eW = (side === "L" ? w.elbowL : w.elbowR) * grow;
    const cW = (side === "L" ? w.cuffL : w.cuffR) * grow;
    // Mid upper arm: lets puff / balloon sleeves bulge between shoulder and elbow.
    const bicepOut = add(a.bicep, mul(a.nUpper, bW));
    const bicepIn = add(a.bicep, mul(a.nUpper, -bW));
    const elbowOut = add(a.elbow, mul(a.nElbow, eW));
    // Inside of a bent elbow: a full-width vertex would cross the arm and fold
    // the sleeve over itself, so shrink it with the bend (cos² of half angle).
    const halfCos = Math.abs(dot(a.nElbow, a.nFore));
    const elbowIn = add(a.elbow, mul(a.nElbow, -eW * Math.max(0.35, halfCos * halfCos)));
    const cuffOut = add(a.cuff, mul(a.nFore, cW));
    const cuffIn = add(a.cuff, mul(a.nFore, -cW));
    return [
      ...quad("arm", capV, pitV, bicepIn, bicepOut),
      ...quad("arm", bicepOut, bicepIn, elbowIn, elbowOut),
      ...quad("arm", elbowOut, elbowIn, cuffIn, cuffOut),
    ];
  };

  return [
    ...quad("legs", kneeR, kneeL, ankleL, ankleR),
    ...quad("legs", hipR, hipL, kneeL, kneeR),
    ...torso,
    ...sleeve("R", capR, pit(f.rSh, -1)),
    ...sleeve("L", capL, pit(f.lSh, 1)),
  ];
}

/** Exponential smoothing of measured widths (camera masks are noisy). */
export function smoothWidths(
  prev: Partial<BodyWidths>,
  next: Partial<BodyWidths>,
  alpha = 0.35
): Partial<BodyWidths> {
  const out: Partial<BodyWidths> = { ...prev };
  (Object.keys(next) as (keyof BodyWidths)[]).forEach((k) => {
    const n = next[k]!;
    const p = prev[k];
    out[k] = p === undefined ? n : p + (n - p) * alpha;
  });
  return out;
}

/** Affine mapping triangle s0,s1,s2 onto d0,d1,d2; null when degenerate. */
export function triangleAffine(
  s0: Vec,
  s1: Vec,
  s2: Vec,
  d0: Vec,
  d1: Vec,
  d2: Vec
): Affine | null {
  const u1 = sub(s1, s0);
  const u2 = sub(s2, s0);
  const v1 = sub(d1, d0);
  const v2 = sub(d2, d0);
  const det = u1.x * u2.y - u2.x * u1.y;
  if (Math.abs(det) < 1e-6) return null;
  const a = (v1.x * u2.y - v2.x * u1.y) / det;
  const c = (v2.x * u1.x - v1.x * u2.x) / det;
  const b = (v1.y * u2.y - v2.y * u1.y) / det;
  const d = (v2.y * u1.x - v1.y * u2.x) / det;
  return { a, b, c, d, e: d0.x - (a * s0.x + c * s0.y), f: d0.y - (b * s0.x + d * s0.y) };
}

export const applyAffine = (m: Affine, p: Vec): Vec => ({
  x: m.a * p.x + m.c * p.y + m.e,
  y: m.b * p.x + m.d * p.y + m.f,
});

/** Torso landmarks a usable try-on needs (both shoulders + both hips). */
const TORSO = [POSE.L_SHOULDER, POSE.R_SHOULDER, POSE.L_HIP, POSE.R_HIP];

/** true when the torso is in view; hips may sit just below the frame. */
export function hasTorso(pose: PosePoints | undefined, minVisibility = 0.5): boolean {
  if (!pose || pose.length < 33) return false;
  const shouldersOk = [POSE.L_SHOULDER, POSE.R_SHOULDER].every(
    (i) => pose[i].visibility >= minVisibility
  );
  return shouldersOk && TORSO.every((i) => Number.isFinite(pose[i].x) && Number.isFinite(pose[i].y));
}

/** Normalised (0..1) landmarks → pixel coordinates of a w×h frame. */
export function toPixels(
  landmarks: { x: number; y: number; visibility?: number }[],
  width: number,
  height: number
): PosePoint[] {
  return landmarks.map((l) => ({
    x: l.x * width,
    y: l.y * height,
    visibility: l.visibility ?? 1,
  }));
}

/**
 * Garment opacity (0..1) at pixel (x, y) of the source photo: 1 below the
 * shoulder line, fading to 0 towards the neck/head.
 */
export function neckFade(pose: PosePoints, x: number, y: number): number {
  const lSh = pose[POSE.L_SHOULDER];
  const rSh = pose[POSE.R_SHOULDER];
  const s = Math.max(len(sub(lSh, rSh)), 1);
  const up = unit(sub(mid(lSh, rSh), mid(pose[POSE.L_HIP], pose[POSE.R_HIP])));
  const shoulderMid = mid(lSh, rSh);
  const height = ((x - shoulderMid.x) * up.x + (y - shoulderMid.y) * up.y) / s;
  if (height <= MESH.neckFadeStart) return 1;
  if (height >= MESH.neckFadeEnd) return 0;
  const t = (height - MESH.neckFadeStart) / (MESH.neckFadeEnd - MESH.neckFadeStart);
  return 1 - t * t * (3 - 2 * t); // smoothstep
}
