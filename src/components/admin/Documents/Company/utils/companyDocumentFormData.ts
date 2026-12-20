import {
  COMPANY_DOCUMENT_TYPES,
  CompanyDocumentType,
  ICompanyDocument,
} from "@/src/types/document";
import { saveDocumentImage, saveFileBody } from "../../utils/documentUtils";
import { CompanyDocumentFormType } from "../Schema";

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
  const image = await saveDocumentImage(id, data.image, data.file, existing?.image);
  return {
    id,
    name: data.name.trim(),
    documentType: data.documentType as CompanyDocumentType,
    description: data.description.trim(),
    file,
    image,
  };
};

/** Free-text search over the visible fields. */
export const searchDocuments = (items: ICompanyDocument[], search: string) => {
  const q = search.trim().toLowerCase();
  if (!q) return items;
  return items.filter((d) =>
    `${d.name} ${d.documentType} ${d.description} ${d.file?.name ?? ""}`
      .toLowerCase()
      .includes(q)
  );
};
