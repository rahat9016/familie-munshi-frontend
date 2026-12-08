import * as Yup from "yup";
import { CERTIFICATE_TYPES } from "../utils/certificateFormData";

export const certificateSchema = Yup.object({
  personName: Yup.string()
    .trim()
    .required("Person's name is required")
    .max(60, "At most 60 characters"),
  certificateType: Yup.string()
    .oneOf([...CERTIFICATE_TYPES], "Select a certificate type")
    .required("Certificate type is required"),
  title: Yup.string()
    .trim()
    .required("Training / course is required")
    .max(80, "At most 80 characters"),
  description: Yup.string().trim().max(240, "At most 240 characters").default(""),
  issueDate: Yup.string().required("Issue date is required"),
  issuedBy: Yup.string()
    .trim()
    .required("Signatory is required")
    .max(50, "At most 50 characters"),
  designation: Yup.string().trim().max(50, "At most 50 characters").default(""),
  /** Optional uploaded signature image (data URL). */
  signature: Yup.string().default(""),
  organization: Yup.string()
    .trim()
    .required("Organization is required")
    .max(50, "At most 50 characters"),
});

export type CertificateFormType = Yup.InferType<typeof certificateSchema>;
