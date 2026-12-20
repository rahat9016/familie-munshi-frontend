import { supplierRoute } from "../../../utils/supplierFormData";
import { RenameDocumentFormType } from "../Schema";

export const supplierDocumentRoute = (supplierId: string, documentId: string) =>
  `${supplierRoute(supplierId)}/documents/${documentId}`;

/** The factory page with its Document tab open. */
export const supplierDocumentsTab = (supplierId: string) => `${supplierRoute(supplierId)}?tab=Document`;

/** "Price list.final.pdf" → { base: "Price list.final", extension: ".pdf" }. */
export const splitFileName = (name: string) => {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? { base: name.slice(0, dot), extension: name.slice(dot) } : { base: name, extension: "" };
};

export const toRenameValues = (name: string): RenameDocumentFormType => ({ name: splitFileName(name).base });

export const renamedFileName = (data: RenameDocumentFormType, extension: string) => `${data.name.trim()}${extension}`;
