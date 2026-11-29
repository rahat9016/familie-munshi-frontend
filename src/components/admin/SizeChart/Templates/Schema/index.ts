import { DIVISIONS, TEMPLATE_STATUSES } from "@/src/types/sizeChart";
import * as Yup from "yup";

export const templateSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Template code is required")
    .max(80, "Template code can be at most 80 characters"),
  category: Yup.string().trim().required("Category is required"),
  fit: Yup.string().trim().required("Fit is required"),
  division: Yup.string()
    .oneOf([...DIVISIONS], "Select a division")
    .required("Division is required"),
  sizeRangeId: Yup.string().required("Select a size range"),
  status: Yup.string()
    .oneOf([...TEMPLATE_STATUSES])
    .required(),
  unit: Yup.string().oneOf(["CM", "INCH"]).required(),
  gprDescription: Yup.string().max(1000).default(""),
  gprHistory: Yup.string().max(300).default(""),
  image: Yup.string().default(""),
});

export type TemplateFormType = Yup.InferType<typeof templateSchema>;
