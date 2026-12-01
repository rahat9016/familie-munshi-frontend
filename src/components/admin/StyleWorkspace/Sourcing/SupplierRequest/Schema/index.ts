import { DATA_PACKAGE_TEMPLATES, SR_TEMPLATES, SR_TYPES } from "@/src/types/styleWorkspace";
import * as Yup from "yup";

export const supplierRequestSchema = Yup.object({
  srType: Yup.string().oneOf([...SR_TYPES]).required("SR type is required"),
  template: Yup.string().oneOf([...SR_TEMPLATES]).required("Template is required"),
  supplier: Yup.string().required("Supplier is required"),
  name: Yup.string().trim().required("Supplier request is required").max(80, "At most 80 characters"),
  requester: Yup.string().default(""),
  dueDate: Yup.string().default(""),
  recipient: Yup.string().default(""),
  dataPackageTemplate: Yup.string().oneOf([...DATA_PACKAGE_TEMPLATES]).required("Data package template is required"),
});

export type SupplierRequestFormType = Yup.InferType<typeof supplierRequestSchema>;
