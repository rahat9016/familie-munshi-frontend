import * as Yup from "yup";

export const sizeRangeSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Size range is required")
    .max(80, "Size range can be at most 80 characters"),
  defaultSize: Yup.string().trim().required("Select a default size"),
  image: Yup.string().default(""),
});

export type SizeRangeFormType = Yup.InferType<typeof sizeRangeSchema>;
