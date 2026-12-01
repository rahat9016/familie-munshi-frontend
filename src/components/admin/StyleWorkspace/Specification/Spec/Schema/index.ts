import { SPEC_TYPES } from "@/src/types/styleWorkspace";
import * as Yup from "yup";

export const specSheetSchema = Yup.object({
  specType: Yup.string().oneOf([...SPEC_TYPES], "This value is required.").required("This value is required."),
  name: Yup.string().trim().max(80, "At most 80 characters").default(""),
  description: Yup.string().trim().max(200, "At most 200 characters").default(""),
});
export type SpecSheetFormType = Yup.InferType<typeof specSheetSchema>;

export const specItemSchema = Yup.object({
  specItem: Yup.string().trim().required("Spec item is required").max(80, "At most 80 characters"),
  code: Yup.string().trim().max(20, "At most 20 characters").default(""),
  description: Yup.string().trim().max(200, "At most 200 characters").default(""),
});
export type SpecItemFormType = Yup.InferType<typeof specItemSchema>;
