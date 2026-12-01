import {
  COMPANY_DOCUMENT_TYPES,
  CompanyDocumentType,
  ICompanyDocument,
} from "@/src/types/document";
import { isImageFile, saveFileBody, toThumbnail } from "../../utils/documentUtils";
import { CompanyDocumentFormType } from "../Schema";
import { CompanyDocumentFilterField, CompanyDocumentFilters } from "../types";

export const COMPANY_DOCUMENT_TYPE_OPTIONS = COMPANY_DOCUMENT_TYPES.map((t) => ({
  label: t,
  value: t,
}));

export const toFormValues = (item?: ICompanyDocument): CompanyDocumentFormType => ({
  name: item?.name ?? "",
  documentType: item?.documentType ?? "General Training",
  description: item?.description ?? "",
  hasExistingFile: !!item?.file,
  file: null,
  image: item?.image ?? "",
});

/** Stores the new file body (if any) and returns the record fields. */
export const toCompanyDocument = async (
  id: string,
  data: CompanyDocumentFormType,
  existing?: ICompanyDocument
): Promise<Omit<ICompanyDocument, "createdAt">> => {
  const file = data.file ? await saveFileBody(id, data.file) : existing?.file;
  const image =
    data.image ||
    (data.file && isImageFile(data.file) ? await toThumbnail(data.file) : "");
  return {
    id,
    name: data.name.trim(),
    documentType: data.documentType as CompanyDocumentType,
    description: data.description.trim(),
    file,
    image: image || undefined,
  };
};

export const filterValueOf = (
  item: ICompanyDocument,
  field: CompanyDocumentFilterField
) => (field === "file" ? (item.file?.name ?? "") : item[field]);

export const filterOptionsOf = (
  items: ICompanyDocument[],
  field: CompanyDocumentFilterField
) =>
  [...new Set(items.map((d) => filterValueOf(d, field)).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  );

export const applyFilters = (
  items: ICompanyDocument[],
  filters: CompanyDocumentFilters,
  search: string
) => {
  const q = search.trim().toLowerCase();
  return items.filter((d) => {
    if (
      q &&
      !`${d.name} ${d.documentType} ${d.description} ${d.file?.name ?? ""}`
        .toLowerCase()
        .includes(q)
    )
      return false;
    return (Object.keys(filters) as CompanyDocumentFilterField[]).every((field) => {
      const selected = filters[field];
      return !selected?.length || selected.includes(filterValueOf(d, field));
    });
  });
};
