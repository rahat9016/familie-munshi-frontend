import { axiosInstance } from "@/src/helpers/axios/axiosInstance";

export const PHOTO_TRY_ON_ENDPOINT = "/public/try-on";
/** Generation takes ~10–25 s; leave room for queueing. */
const PHOTO_TRY_ON_TIMEOUT_MS = 90_000;
const MAX_SIDE = 1280;

export interface PhotoTryOnResult {
  /** JPEG data URI. */
  image: string;
  durationMillis: number;
}

/** Current camera frame as JPEG, unmirrored (how others see you). */
export function captureFrame(video: HTMLVideoElement): Promise<Blob> {
  const scale = Math.min(1, MAX_SIDE / Math.max(video.videoWidth, video.videoHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not take the photo"))),
      "image/jpeg",
      0.9
    )
  );
}

/**
 * Sends the snapshot + product photo to the backend, which forwards them to
 * the AI try-on service (nothing is stored). `consent` must be true.
 */
export async function requestPhotoTryOn(
  person: Blob,
  garmentImageUrl: string,
  consent: boolean
): Promise<PhotoTryOnResult> {
  const garmentRes = await fetch(garmentImageUrl);
  if (!garmentRes.ok) throw new Error("Product photo could not be loaded");
  const garment = await garmentRes.blob();

  const fd = new FormData();
  fd.append("person", person, "person.jpg");
  fd.append("garment", garment, `garment.${garment.type.split("/")[1] || "png"}`);
  fd.append("consent", String(consent));

  // axiosInstance unwraps the envelope → `.data` is the payload.
  const res = (await axiosInstance.post(PHOTO_TRY_ON_ENDPOINT, fd, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: PHOTO_TRY_ON_TIMEOUT_MS,
  })) as unknown as { data: PhotoTryOnResult };
  return res.data;
}
