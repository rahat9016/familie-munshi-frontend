import { readImageFile } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";

/** Longest side kept for option pictures — big enough for the zoom view. */
const OPTION_IMAGE_SIDE = 1600;

/** Image files from a drop / paste / file input (other files ignored). */
export const imageFilesOf = (list?: FileList | DataTransferItemList | null): File[] => {
  if (!list) return [];
  const files: File[] = [];
  for (const entry of Array.from(list as ArrayLike<File | DataTransferItem>)) {
    const file = entry instanceof File ? entry : entry.kind === "file" ? entry.getAsFile() : null;
    if (file && file.type.startsWith("image/")) files.push(file);
  }
  return files;
};

/** Read files as data URLs; failures come back as messages. */
export const readOptionImages = async (files: File[]) => {
  const results = await Promise.allSettled(files.map((f) => readImageFile(f, OPTION_IMAGE_SIDE)));
  return {
    images: results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])),
    errors: results.flatMap((r) => (r.status === "rejected" ? [(r.reason as Error).message] : [])),
  };
};
