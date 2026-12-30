import type { PosePoints } from "@/src/types/tryOn";
import { POSE } from "./garmentMesh";

export interface PhotoReadiness {
  /** false = AI photo blocked until the hint is fixed. */
  ok: boolean;
  /** What to change; with ok=true it is only a tip. */
  hint?: string;
}

const VISIBLE = 0.5;

/**
 * Is the current pose good enough for the AI photo? The generative try-on
 * needs a front view with both shoulders in the frame and not too close.
 * Hips in view give a better result but are only a tip (desk webcams).
 */
export function photoReadiness(
  pose: PosePoints | null,
  width: number,
  height: number
): PhotoReadiness {
  if (!pose) return { ok: false, hint: "Step into the frame" };
  const lSh = pose[POSE.L_SHOULDER];
  const rSh = pose[POSE.R_SHOULDER];
  const lHip = pose[POSE.L_HIP];
  const rHip = pose[POSE.R_HIP];

  const inFrame = (p: { x: number; y: number }) =>
    p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height;
  if (lSh.visibility < VISIBLE || rSh.visibility < VISIBLE || !inFrame(lSh) || !inFrame(rSh)) {
    return { ok: false, hint: "Move so both shoulders are in view" };
  }

  const shoulderWidth = Math.hypot(lSh.x - rSh.x, lSh.y - rSh.y);
  if (shoulderWidth > width * 0.6) return { ok: false, hint: "Step back a little" };

  const tilt = Math.abs((Math.atan2(lSh.y - rSh.y, lSh.x - rSh.x) * 180) / Math.PI);
  const tiltFromLevel = Math.min(tilt, 180 - tilt);
  if (tiltFromLevel > 15) return { ok: false, hint: "Stand up straight" };

  // Side view: shoulders look narrow compared with the torso height.
  const torsoHeight = Math.hypot(
    (lSh.x + rSh.x) / 2 - (lHip.x + rHip.x) / 2,
    (lSh.y + rSh.y) / 2 - (lHip.y + rHip.y) / 2
  );
  if (torsoHeight > 0 && shoulderWidth / torsoHeight < 0.45) {
    return { ok: false, hint: "Turn to face the camera" };
  }

  const hipsVisible =
    lHip.visibility >= VISIBLE && rHip.visibility >= VISIBLE && inFrame(lHip) && inFrame(rHip);
  return hipsVisible ? { ok: true } : { ok: true, hint: "Tip: step back so your hips are in view" };
}
