import { COLORED_MATERIAL_STATUSES } from "@/src/types/material";
import * as Yup from "yup";

export const coloredMaterialSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Colored material is required")
    .max(100, "At most 100 characters"),
  image: Yup.string().default(""),
  printDesign: Yup.string().trim().max(100, "At most 100 characters").default(""),
  colorSpecification: Yup.string()
    .trim()
    .max(100, "At most 100 characters")
    .default(""),
  description: Yup.string().trim().max(500, "At most 500 characters").default(""),
  pantone: Yup.string().trim().max(50, "At most 50 characters").default(""),
  colorStandard: Yup.string().default(""),
  status: Yup.string()
    .oneOf([...COLORED_MATERIAL_STATUSES], "Select a status")
    .required("Status is required"),
  active: Yup.boolean().default(true),
});

export type ColoredMaterialFormType = Yup.InferType<typeof coloredMaterialSchema>;
