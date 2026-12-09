import {
  isImageFile,
  saveDocumentImage,
  saveFileBody,
} from "@/src/components/admin/Documents/utils/documentUtils";
import { IStyleDocument } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { StyleDocumentFormType } from "../Schema";

export const toFormValues = (item?: IStyleDocument): StyleDocumentFormType => ({
  name: item?.name ?? "",
  documentType: (item?.documentType ??
    "Document") as StyleDocumentFormType["documentType"],
  revisionDescription: item?.revisionDescription ?? "",
  hasExistingFile: true,
  file: null,
  image: item?.image ?? "",
});

/** Edit form → patch. A replaced file counts as a new revision. */
export const saveStyleDocument = async (
  item: IStyleDocument,
  d: StyleDocumentFormType
): Promise<Partial<IStyleDocument>> => {
  // A new image file brings its own picture, unless one was picked by hand.
  const keepsOld = d.image === (item.image ?? "");
  const image = keepsOld && d.file && isImageFile(d.file) ? "" : d.image;
  const thumbnail = await saveDocumentImage(item.id, image, d.file, item.image);
  const file = d.file ? await saveFileBody(item.id, d.file) : item.file;
  return {
    name: d.name.trim(),
    documentType: d.documentType,
    revisionDescription: d.revisionDescription.trim(),
    image: thumbnail,
    file,
    ...(d.file
      ? { revision: item.revision + 1, revisionCreated: nowIso() }
      : {}),
  };
};

/** Uploaded file → new document, or the next revision of `existing`. */
export const toUploadedDocument = async (
  file: File,
  documentType: string,
  existing?: IStyleDocument
): Promise<IStyleDocument> => {
  const id = existing?.id ?? newLocalId("sd");
  const stored = await saveFileBody(id, file);
  // The picture is optional: an unreadable one must not block the upload.
  const image = isImageFile(file)
    ? await saveDocumentImage(id, "", file).catch(() => undefined)
    : existing?.image;
  return {
    id,
    name: existing?.name ?? file.name,
    documentType: existing?.documentType ?? documentType,
    revision: (existing?.revision ?? 0) + 1,
    revisionCreated: nowIso(),
    revisionDescription: existing?.revisionDescription ?? "",
    file: stored,
    image,
    cellComments: existing?.cellComments,
  };
};
