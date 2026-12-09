import {
  ICompanyDocument,
  IPersonnelDocument,
  IStoredFile,
} from "@/src/types/document";
import { deleteImage, getImage, putImage } from "@/src/utils/imageStore";
import { toast } from "react-toastify";
import {
  fileExtension,
  formatBytes,
  readFileAsDataUrl,
  readImageFile,
} from "../../SizeChart/utils/sizeChartUtils";
import {
  SEED_COMPANY_DOCUMENTS,
  SEED_PERSONNEL_DOCUMENTS,
} from "../data/mockDocumentData";
import { createSamplePdf } from "./samplePdf";

export const DOCUMENTS_ROUTE = "/admin/product-development/documents";
export const PERSONNEL_ROUTE = `${DOCUMENTS_ROUTE}/personnel`;
export const GENERATE_CERTIFICATE_ROUTE = `${PERSONNEL_ROUTE}/generate-certificate`;
/** Full-screen reader, outside the admin chrome (see app/document-viewer). */
export const DOCUMENT_VIEWER_ROUTE = "/document-viewer";

export const MAX_FILE_BYTES = 50 * 1024 * 1024;

export const DOCUMENT_ACCEPT =
  ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.zip,.png,.jpg,.jpeg,.webp,.mp4,.mov,.webm";

/** File bodies live in IndexedDB; only metadata goes in the store. */
const fileKey = (id: string) => `document-file:${id}`;
/** Full-size preview image (the store keeps only the table thumbnail). */
const imageKey = (id: string) => `document-image:${id}`;

const IMAGE_TYPES = ["PNG", "JPG", "JPEG", "WEBP", "GIF", "SVG"];

/** Longest edge kept for the popup preview image. */
const FULL_IMAGE_SIDE = 1600;

export { fileExtension };

export const fileSizeLabel = (file?: IStoredFile) =>
  file?.size ? formatBytes(file.size) : "";

export const isImageFile = (file: File) => file.type.startsWith("image/");

/** Store the body under the document id and return its metadata. */
export const saveFileBody = async (
  id: string,
  file: File
): Promise<IStoredFile> => {
  await putImage(fileKey(id), await readFileAsDataUrl(file));
  return { name: file.name, type: fileExtension(file.name), size: file.size };
};

export const saveDataUrlBody = async (id: string, dataUrl: string) =>
  putImage(fileKey(id), dataUrl);

export const deleteFileBody = (id: string) =>
  Promise.all([deleteImage(fileKey(id)), deleteImage(imageKey(id))]);

const dataUrlToBlob = async (dataUrl: string) => (await fetch(dataUrl)).blob();

/** MIME per extension — browsers pick their viewer from this. */
const MIME_TYPES: Record<string, string> = {
  PDF: "application/pdf",
  PNG: "image/png",
  JPG: "image/jpeg",
  JPEG: "image/jpeg",
  WEBP: "image/webp",
  GIF: "image/gif",
  SVG: "image/svg+xml",
  MP4: "video/mp4",
  WEBM: "video/webm",
  MOV: "video/quicktime",
  TXT: "text/plain",
  CSV: "text/csv",
};

export type DocumentPreviewKind = "pdf" | "image" | "video" | "text" | "none";

/** How the viewer tab shows a file; "none" → download only. */
export const previewKindOf = (file?: IStoredFile): DocumentPreviewKind => {
  const type = file?.type ?? "";
  if (type === "PDF") return "pdf";
  if (IMAGE_TYPES.includes(type)) return "image";
  if (["MP4", "WEBM", "MOV"].includes(type)) return "video";
  if (["TXT", "CSV"].includes(type)) return "text";
  return "none";
};

export const MISSING_FILE_MESSAGE =
  "No file stored for this document yet — use Edit to upload it.";

/**
 * Stored body as a Blob typed from the file extension. Data-URL MIME
 * parameters (jsPDF adds `;filename=…`) would otherwise stop the browser's
 * PDF viewer and force a download.
 */
export const loadFileBlob = async (
  id: string,
  file: IStoredFile
): Promise<Blob | null> => {
  const dataUrl = await getImage(fileKey(id));
  if (!dataUrl) return null;
  const raw = await dataUrlToBlob(dataUrl);
  const type =
    MIME_TYPES[file.type] || raw.type.split(";")[0] || "application/octet-stream";
  return new Blob([raw], { type });
};

/** Saves the blob under its real file name (blob URL — fine for big files). */
export const saveBlobAs = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

export const downloadFileBody = async (id: string, file?: IStoredFile) => {
  if (!file) {
    toast.info("No file attached to this document.");
    return;
  }
  const blob = await loadFileBlob(id, file);
  if (!blob) {
    toast.info(MISSING_FILE_MESSAGE);
    return;
  }
  saveBlobAs(blob, file.name);
};

type LibraryDocument = ICompanyDocument | IPersonnelDocument;

const SAMPLE_IDS = new Set(
  [...SEED_COMPANY_DOCUMENTS, ...SEED_PERSONNEL_DOCUMENTS].map((d) => d.id)
);

/** Built-in sample PDF row that has no uploaded file yet. */
const isSamplePdf = (doc: LibraryDocument) =>
  SAMPLE_IDS.has(doc.id) && doc.file?.type === "PDF" && !doc.file.size;

/**
 * Document library file. Sample PDF rows get a generated placeholder
 * (stored once), so they open and download like uploaded ones.
 */
export const loadDocumentBlob = async (doc: LibraryDocument) => {
  if (!doc.file) return null;
  const blob = await loadFileBlob(doc.id, doc.file);
  if (blob || !isSamplePdf(doc)) return blob;
  await saveDataUrlBody(doc.id, await createSamplePdf(doc));
  return loadFileBlob(doc.id, doc.file);
};

/** File chip → download (the only action that downloads). */
export const downloadDocument = async (doc: LibraryDocument) => {
  if (!doc.file) {
    toast.info("No file attached to this document.");
    return;
  }
  const blob = await loadDocumentBlob(doc);
  if (!blob) {
    toast.info(MISSING_FILE_MESSAGE);
    return;
  }
  saveBlobAs(blob, doc.file.name);
};

/** Viewer page for one document — opened in a new tab. */
export const documentViewerHref = (id: string) =>
  `${DOCUMENT_VIEWER_ROUTE}/${id}`;

/** Same viewer, showing the document's picture (click to zoom). */
export const documentImageHref = (id: string) =>
  `${documentViewerHref(id)}?view=image`;

/** Document name → read it in a new tab (PDF, image, video, text); no download. */
export const openDocument = (id: string) => {
  window.open(documentViewerHref(id), "_blank", "noopener");
};

/** Small inline thumbnail for the table's Image column. */
export const toThumbnail = (file: File) => readImageFile(file, 320);

/** Large version kept by the image field until the form is saved. */
export const toFullImage = (file: File) => readImageFile(file, FULL_IMAGE_SIDE);

const dataUrlToThumbnail = async (dataUrl: string) => {
  const blob = await dataUrlToBlob(dataUrl);
  return toThumbnail(new File([blob], "image", { type: blob.type }));
};

/**
 * Form `image` → record thumbnail. A newly picked image is stored full size
 * in IndexedDB for the popup; an image file without a picked image uses
 * the file itself.
 */
export const saveDocumentImage = async (
  id: string,
  image: string,
  file?: File | null,
  existingImage?: string
): Promise<string | undefined> => {
  if (image && image === existingImage) return image;
  if (image) {
    await putImage(imageKey(id), image);
    return dataUrlToThumbnail(image);
  }
  await deleteImage(imageKey(id));
  if (file && isImageFile(file)) return toThumbnail(file);
  return undefined;
};

/** Full-size image for the popup; `null` → fall back to the thumbnail. */
export const loadFullImage = async (id: string, file?: IStoredFile) => {
  const picked = await getImage(imageKey(id));
  if (picked) return picked;
  if (file && IMAGE_TYPES.includes(file.type)) return getImage(fileKey(id));
  return null;
};
