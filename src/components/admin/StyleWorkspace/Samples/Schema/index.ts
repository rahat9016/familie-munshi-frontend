import { SAMPLE_TYPES } from "@/src/types/styleWorkspace";
import * as Yup from "yup";

export const sampleSchema = Yup.object({
  supplier: Yup.string().required("Supplier is required"),
  type: Yup.string()
    .oneOf([...SAMPLE_TYPES], "Select a sample type")
    .required("Type is required"),
  alternateSizeRange: Yup.string().default(""),
  colorsSizesMode: Yup.string().oneOf(["Colors and Sizes", "Colors only"]).default("Colors and Sizes"),
  colors: Yup.array(Yup.string().required()).min(1, "Pick at least one color").required(),
  sizes: Yup.array(Yup.string().required())
    .default([])
    .when("colorsSizesMode", {
      is: "Colors and Sizes",
      then: (s) => s.min(1, "Pick at least one size"),
    }),
  quantity: Yup.number()
    .typeError("Quantity must be a number")
    .integer("Whole numbers only")
    .min(1, "At least 1")
    .max(9999, "At most 9999")
    .required("Quantity is required"),
});

export type SampleFormType = Yup.InferType<typeof sampleSchema>;

export const styleReviewSchema = Yup.object({
  name: Yup.string().trim().required("Name is required").max(80, "At most 80 characters"),
});

export type StyleReviewFormType = Yup.InferType<typeof styleReviewSchema>;
