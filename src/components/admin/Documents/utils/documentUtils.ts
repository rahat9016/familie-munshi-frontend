import { IStoredFile } from "@/src/types/document";
import { deleteImage, getImage, putImage } from "@/src/utils/imageStore";
import { toast } from "react-toastify";
import {
  fileExtension,
  formatBytes,
  readFileAsDataUrl,
  readImageFile,
} from "../../SizeChart/utils/sizeChartUtils";

export const DOCUMENTS_ROUTE = "/admin/product-development/documents";
export const PERSONNEL_ROUTE = `${DOCUMENTS_ROUTE}/personnel`;
export const GENERATE_CERTIFICATE_ROUTE = `${PERSONNEL_ROUTE}/generate-certificate`;

export const MAX_FILE_BYTES = 50 * 1024 * 1024;

export const DOCUMENT_ACCEPT =
  ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.zip,.png,.jpg,.jpeg,.webp,.mp4,.mov,.webm";

/** File bodies live in IndexedDB; only metadata goes in the store. */
const fileKey = (id: string) => `document-file:${id}`;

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

export const deleteFileBody = (id: string) => deleteImage(fileKey(id));

export const downloadFileBody = async (id: string, file?: IStoredFile) => {
  if (!file) {
    toast.info("No file attached to this document.");
    return;
  }
  const dataUrl = await getImage(fileKey(id));
  if (!dataUrl) {
    toast.info("This sample document has no stored file — upload it again.");
    return;
  }
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = file.name;
  a.click();
};

/** Small inline thumbnail for the table's Image column. */
export const toThumbnail = (file: File) => readImageFile(file, 320);
