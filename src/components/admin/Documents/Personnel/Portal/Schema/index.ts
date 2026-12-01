import { PERSONNEL_DOCUMENT_TYPES } from "@/src/types/document";
import * as Yup from "yup";
import { documentFileSchema } from "../../../shared/documentFileSchema";

export const personnelDocumentSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Document name is required")
    .max(150, "At most 150 characters"),
  personName: Yup.string()
    .trim()
    .required("Person's name is required")
    .max(100, "At most 100 characters"),
  documentType: Yup.string()
    .oneOf([...PERSONNEL_DOCUMENT_TYPES], "Select a document type")
    .required("Document type is required"),
  description: Yup.string().trim().max(300, "At most 300 characters").default(""),
  hasExistingFile: Yup.boolean().default(false),
  file: documentFileSchema,
  image: Yup.string().default(""),
});

export type PersonnelDocumentFormType = Yup.InferType<typeof personnelDocumentSchema>;
