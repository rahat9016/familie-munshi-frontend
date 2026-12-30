import type { PosePoints } from "@/src/types/tryOn";
import { POSE } from "./garmentMesh";

export type FitState = "no-person" | "too-close" | "too-far" | "ok";

export interface FitReadiness {
  state: FitState;
  /** Rough camera distance in metres (from shoulder width); null when unknown. */
  distanceM: number | null;
  hint?: string;
}

/** Average adult shoulder width (m) and a typical webcam horizontal field of view. */
const SHOULDER_M = 0.4;
const CAMERA_FOV_DEG = 65;
const VISIBLE = 0.6;

/** Distance band where shoulders and hips fit a normal webcam frame. */
export const FIT_RANGE_M = { min: 1.5, max: 3.5 } as const;

/**
 * Rough distance from the camera: pinhole model with an assumed shoulder
 * width and field of view. Good enough to say "step back", not a measurement.
 */
export function estimateDistance(shoulderPx: number, frameWidth: number): number | null {
  if (shoulderPx <= 1 || frameWidth <= 0) return null;
  const focalPx = frameWidth / 2 / Math.tan(((CAMERA_FOV_DEG / 2) * Math.PI) / 180);
  return (SHOULDER_M * focalPx) / shoulderPx;
}

/**
 * Is the person far enough away to wear the garment? Needs both shoulders
 * and both hips inside the frame; otherwise says which way to move.
 */
export function fitReadiness(
  pose: PosePoints | null,
  width: number,
  height: number
): FitReadiness {
  if (!pose) return { state: "no-person", distanceM: null, hint: "Step into the frame" };
  const lSh = pose[POSE.L_SHOULDER];
  const rSh = pose[POSE.R_SHOULDER];
  const lHip = pose[POSE.L_HIP];
  const rHip = pose[POSE.R_HIP];
  const distanceM = estimateDistance(Math.hypot(lSh.x - rSh.x, lSh.y - rSh.y), width);

  const inFrame = (p: { x: number; y: number; visibility: number }) =>
    p.visibility >= VISIBLE && p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height;

  if (distanceM !== null && distanceM > FIT_RANGE_M.max) {
    return { state: "too-far", distanceM, hint: "Come a little closer" };
  }
  if (distanceM !== null && distanceM < FIT_RANGE_M.min) {
    return { state: "too-close", distanceM, hint: "Step back until your hips are in view" };
  }
  if (![lSh, rSh, lHip, rHip].every(inFrame)) {
    // Far enough, but the camera still cuts off the hips (e.g. laptop on a desk).
    return { state: "too-close", distanceM, hint: "Step back a bit more or point the camera lower" };
  }
  return { state: "ok", distanceM };
}

/**
 * Debounced "show the garment" switch: turns on after the fit has been ok
 * for `showAfterMs`, off after it has been bad for `hideAfterMs`, so the
 * dress does not flicker at the edge of the frame.
 */
export class FitGate {
  private visible = false;
  private since = 0;
  private pendingOk: boolean | null = null;
  /** When the garment became visible (for the fade-in). */
  shownAt = 0;

  private readonly showAfterMs: number;
  private readonly hideAfterMs: number;

  constructor(showAfterMs = 400, hideAfterMs = 900) {
    this.showAfterMs = showAfterMs;
    this.hideAfterMs = hideAfterMs;
  }

  update(ok: boolean, nowMs: number): boolean {
    if (ok === this.visible) {
      this.pendingOk = null;
      return this.visible;
    }
    if (this.pendingOk !== ok) {
      this.pendingOk = ok;
      this.since = nowMs;
    }
    const wait = ok ? this.showAfterMs : this.hideAfterMs;
    if (nowMs - this.since >= wait) {
      this.visible = ok;
      this.pendingOk = null;
      if (ok) this.shownAt = nowMs;
    }
    return this.visible;
  }

  /** 0→1 over `ms` after the garment appeared. */
  fadeIn(nowMs: number, ms = 300): number {
    return this.visible ? Math.min(1, (nowMs - this.shownAt) / ms) : 0;
  }

  reset() {
    this.visible = false;
    this.pendingOk = null;
  }
}
