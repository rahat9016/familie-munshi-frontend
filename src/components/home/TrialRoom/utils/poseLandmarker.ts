import type { PoseLandmarker } from "@mediapipe/tasks-vision";

/**
 * Self-hosted MediaPipe assets: no camera frame or IP goes to a CDN.
 * wasm is copied from node_modules by scripts/copy-mediapipe-wasm.mjs.
 */
export const MEDIAPIPE_WASM_PATH = "/mediapipe/wasm";
export const POSE_MODEL_PATH = "/mediapipe/pose_landmarker_lite.task";

type Mode = "IMAGE" | "VIDEO";
const cache = new Map<Mode, Promise<PoseLandmarker>>();

async function create(mode: Mode): Promise<PoseLandmarker> {
  const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
  const fileset = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_PATH);
  const options = (delegate: "GPU" | "CPU") => ({
    baseOptions: { modelAssetPath: POSE_MODEL_PATH, delegate },
    runningMode: mode,
    numPoses: 1,
    // Person mask: cuts the garment out of the product photo (IMAGE) and
    // measures the user's silhouette so the garment covers it (VIDEO).
    outputSegmentationMasks: true,
  });
  try {
    return await PoseLandmarker.createFromOptions(fileset, options("GPU"));
  } catch {
    // No WebGL (some browsers / headless): slower but works everywhere.
    return PoseLandmarker.createFromOptions(fileset, options("CPU"));
  }
}

/** One shared landmarker per mode (IMAGE = product photos, VIDEO = camera). */
export function getPoseLandmarker(mode: Mode): Promise<PoseLandmarker> {
  let p = cache.get(mode);
  if (!p) {
    p = create(mode);
    cache.set(mode, p);
    p.catch(() => cache.delete(mode));
  }
  return p;
}
