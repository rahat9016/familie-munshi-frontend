import { documentFileSchema } from "@/src/components/admin/Documents/shared/documentFileSchema";
import { STYLE_DOCUMENT_TYPES } from "@/src/types/styleWorkspace";
import * as Yup from "yup";

export const styleDocumentSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Document name is required")
    .max(150, "At most 150 characters"),
  documentType: Yup.string()
    .oneOf([...STYLE_DOCUMENT_TYPES], "Select a document type")
    .required("Document type is required"),
  revisionDescription: Yup.string()
    .trim()
    .max(2000, "At most 2000 characters")
    .default(""),
  hasExistingFile: Yup.boolean().default(true),
  file: documentFileSchema,
  image: Yup.string().default(""),
});

export type StyleDocumentFormType = Yup.InferType<typeof styleDocumentSchema>;
