import { DIMENSION_TYPES } from "@/src/types/sizeChart";
import * as Yup from "yup";

const sizeType = Yup.string()
  .trim()
  .max(12, "At most 12 characters")
  .default("");

export const sizeSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Size is required")
    .max(20, "Size can be at most 20 characters"),
  dimensionType: Yup.string()
    .oneOf([...DIMENSION_TYPES], "Select a dimension type")
    .required("Dimension type is required"),
  sizeTypes: Yup.object({
    D: sizeType,
    US: sizeType,
    UK: sizeType,
    F: sizeType,
    AUS: sizeType,
    ASIAN: sizeType,
  }).required(),
});

export type SizeFormType = Yup.InferType<typeof sizeSchema>;
