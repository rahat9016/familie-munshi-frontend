import type { BodyWidths, GarmentSource, PosePoints } from "@/src/types/tryOn";
import { buildMesh, triangleAffine, Vec } from "./garmentMesh";

/** Grow a triangle ~1px around its centre so neighbouring pieces leave no seam. */
const inflate = (pts: Vec[], px: number): Vec[] => {
  const cx = (pts[0].x + pts[1].x + pts[2].x) / 3;
  const cy = (pts[0].y + pts[1].y + pts[2].y) / 3;
  return pts.map((p) => {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const l = Math.hypot(dx, dy) || 1;
    return { x: p.x + (dx / l) * px, y: p.y + (dy / l) * px };
  });
};

/**
 * Warps the garment from the product model's pose onto `pose` (fitted to
 * the user's measured silhouette `bodyWidths`): every mesh
 * triangle is clipped on the canvas and drawn with its own affine transform.
 * Returns the number of triangles drawn.
 */
export function drawGarment(
  ctx: CanvasRenderingContext2D,
  garment: GarmentSource,
  pose: PosePoints,
  opacity = 1,
  bodyWidths: Partial<BodyWidths> = {}
): number {
  // Garment edge (product photo) → body edge (camera): the garment covers the body.
  const src = buildMesh(garment.pose, garment.widths);
  const dst = buildMesh(pose, bodyWidths);
  let drawn = 0;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  for (let i = 0; i < src.length; i++) {
    const s = src[i].tri;
    const d = dst[i].tri;
    const m = triangleAffine(s[0], s[1], s[2], d[0], d[1], d[2]);
    if (!m) continue;
    const clip = inflate(d, 1);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(clip[0].x, clip[0].y);
    ctx.lineTo(clip[1].x, clip[1].y);
    ctx.lineTo(clip[2].x, clip[2].y);
    ctx.closePath();
    ctx.clip();
    ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
    ctx.drawImage(garment.canvas, 0, 0);
    ctx.restore();
    drawn++;
  }
  ctx.restore();
  return drawn;
}

/** Debug overlay: shoulder/hip/limb lines of a pose. */
export function drawSkeleton(ctx: CanvasRenderingContext2D, pose: PosePoints, bodyWidths: Partial<BodyWidths> = {}) {
  const lines: [number, number][] = [
    [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
    [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28],
  ];
  ctx.save();
  // Fitted mesh (thin) under the bones.
  ctx.strokeStyle = "rgba(255, 220, 0, 0.8)";
  ctx.lineWidth = 1;
  for (const { tri } of buildMesh(pose, bodyWidths)) {
    ctx.beginPath();
    ctx.moveTo(tri[0].x, tri[0].y);
    ctx.lineTo(tri[1].x, tri[1].y);
    ctx.lineTo(tri[2].x, tri[2].y);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(0, 200, 255, 0.9)";
  ctx.lineWidth = 3;
  for (const [a, b] of lines) {
    ctx.beginPath();
    ctx.moveTo(pose[a].x, pose[a].y);
    ctx.lineTo(pose[b].x, pose[b].y);
    ctx.stroke();
  }
  ctx.restore();
}
