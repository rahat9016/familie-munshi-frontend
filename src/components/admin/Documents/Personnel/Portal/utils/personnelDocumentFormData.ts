import {
  PERSONNEL_DOCUMENT_TYPES,
  PersonnelDocumentType,
  IPersonnelDocument,
} from "@/src/types/document";
import { saveDocumentImage, saveFileBody } from "../../../utils/documentUtils";
import { PersonnelDocumentFormType } from "../Schema";

export const PERSONNEL_DOCUMENT_TYPE_OPTIONS = PERSONNEL_DOCUMENT_TYPES.map((t) => ({
  label: t,
  value: t,
}));

export const toFormValues = (item?: IPersonnelDocument): PersonnelDocumentFormType => ({
  name: item?.name ?? "",
  personName: item?.personName ?? "",
  documentType: item?.documentType ?? "Training Certificate",
  description: item?.description ?? "",
  hasExistingFile: !!item?.file,
  file: null,
  image: item?.image ?? "",
});

/** Stores the new file body (if any) and returns the record fields. */
export const toPersonnelDocument = async (
  id: string,
  data: PersonnelDocumentFormType,
  existing?: IPersonnelDocument
): Promise<Omit<IPersonnelDocument, "createdAt">> => {
  const file = data.file ? await saveFileBody(id, data.file) : existing?.file;
  const image = await saveDocumentImage(id, data.image, data.file, existing?.image);
  return {
    id,
    name: data.name.trim(),
    personName: data.personName.trim(),
    certificateNo: existing?.certificateNo,
    documentType: data.documentType as PersonnelDocumentType,
    description: data.description.trim(),
    file,
    image,
  };
};

/** Free-text search over the visible fields. */
export const searchDocuments = (items: IPersonnelDocument[], search: string) => {
  const q = search.trim().toLowerCase();
  if (!q) return items;
  return items.filter((d) =>
    `${d.name} ${d.documentType} ${d.description} ${d.personName} ${d.file?.name ?? ""}`
      .toLowerCase()
      .includes(q)
  );
};
