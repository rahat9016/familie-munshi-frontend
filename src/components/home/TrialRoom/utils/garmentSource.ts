import type { GarmentSource, PosePoints } from "@/src/types/tryOn";
import { hasTorso, measureWidths, neckFade, toPixels } from "./garmentMesh";
import { getPoseLandmarker } from "./poseLandmarker";

/** Longest side of the cut-out garment (keeps per-frame drawing cheap). */
const MAX_SIDE = 900;

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    // Needed to read pixels of images served from another host (API/CDN).
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Product image could not be loaded"));
    img.src = url;
  });

/**
 * Product photo → garment: finds the model's pose and person mask, makes
 * everything outside the person transparent. Throws when no model is found.
 */
export async function createGarmentSource(imageUrl: string): Promise<GarmentSource> {
  const img = await loadImage(imageUrl);
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.round(img.naturalWidth * scale);
  const height = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas is not supported");
  ctx.drawImage(img, 0, 0, width, height);

  const landmarker = await getPoseLandmarker("IMAGE");
  const result = landmarker.detect(canvas);
  const mask = result.segmentationMasks?.[0];
  try {
    const landmarks = result.landmarks[0];
    const pose = landmarks ? toPixels(landmarks, width, height) : undefined;
    if (!pose || !hasTorso(pose, 0.3)) {
      throw new Error("No model found in this product photo");
    }
    applyMask(ctx, width, height, pose, mask);
    const alpha = ctx.getImageData(0, 0, width, height).data;
    const widths = measureWidths(pose, (x, y) => {
      const xi = Math.round(x);
      const yi = Math.round(y);
      if (xi < 0 || yi < 0 || xi >= width || yi >= height) return 0;
      return alpha[(yi * width + xi) * 4 + 3] / 255;
    });
    return { canvas, pose, widths };
  } finally {
    mask?.close();
  }
}

/**
 * Alpha = person mask (soft edge between 0.35 and 0.65) × neck fade, so only
 * the garment remains. Without a mask only the neck fade applies.
 */
function applyMask(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  pose: PosePoints,
  personMask?: { getAsFloat32Array(): Float32Array; width: number; height: number }
) {
  const mask = personMask?.getAsFloat32Array();
  const maskW = personMask?.width ?? 1;
  const maskH = personMask?.height ?? 1;
  const image = ctx.getImageData(0, 0, width, height);
  const px = image.data;
  for (let y = 0; y < height; y++) {
    const my = Math.min(maskH - 1, Math.floor((y * maskH) / height));
    for (let x = 0; x < width; x++) {
      const mx = Math.min(maskW - 1, Math.floor((x * maskW) / width));
      const person = mask ? Math.max(0, Math.min(1, (mask[my * maskW + mx] - 0.35) / 0.3)) : 1;
      const a = person * neckFade(pose, x, y);
      px[(y * width + x) * 4 + 3] = Math.round(px[(y * width + x) * 4 + 3] * a);
    }
  }
  ctx.putImageData(image, 0, 0);
}
