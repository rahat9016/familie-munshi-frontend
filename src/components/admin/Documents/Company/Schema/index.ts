import { COMPANY_DOCUMENT_TYPES } from "@/src/types/document";
import * as Yup from "yup";
import { documentFileSchema } from "../../shared/documentFileSchema";

export const companyDocumentSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Document name is required")
    .max(150, "At most 150 characters"),
  documentType: Yup.string()
    .oneOf([...COMPANY_DOCUMENT_TYPES], "Select a document type")
    .required("Document type is required"),
  description: Yup.string().trim().max(300, "At most 300 characters").default(""),
  hasExistingFile: Yup.boolean().default(false),
  file: documentFileSchema,
  image: Yup.string().default(""),
});

export type CompanyDocumentFormType = Yup.InferType<typeof companyDocumentSchema>;
