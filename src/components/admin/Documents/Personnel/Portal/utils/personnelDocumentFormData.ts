import {
  PERSONNEL_DOCUMENT_TYPES,
  PersonnelDocumentType,
  IPersonnelDocument,
} from "@/src/types/document";
import { isImageFile, saveFileBody, toThumbnail } from "../../../utils/documentUtils";
import { PersonnelDocumentFormType } from "../Schema";
import { PersonnelDocumentFilterField, PersonnelDocumentFilters } from "../types";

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
  const image =
    data.image ||
    (data.file && isImageFile(data.file) ? await toThumbnail(data.file) : "");
  return {
    id,
    name: data.name.trim(),
    personName: data.personName.trim(),
    certificateNo: existing?.certificateNo,
    documentType: data.documentType as PersonnelDocumentType,
    description: data.description.trim(),
    file,
    image: image || undefined,
  };
};

export const filterValueOf = (
  item: IPersonnelDocument,
  field: PersonnelDocumentFilterField
) => (field === "file" ? (item.file?.name ?? "") : item[field]);

export const filterOptionsOf = (
  items: IPersonnelDocument[],
  field: PersonnelDocumentFilterField
) =>
  [...new Set(items.map((d) => filterValueOf(d, field)).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  );

export const applyFilters = (
  items: IPersonnelDocument[],
  filters: PersonnelDocumentFilters,
  search: string
) => {
  const q = search.trim().toLowerCase();
  return items.filter((d) => {
    if (
      q &&
      !`${d.name} ${d.personName} ${d.documentType} ${d.description} ${d.file?.name ?? ""}`
        .toLowerCase()
        .includes(q)
    )
      return false;
    return (Object.keys(filters) as PersonnelDocumentFilterField[]).every((field) => {
      const selected = filters[field];
      return !selected?.length || selected.includes(filterValueOf(d, field));
    });
  });
};
