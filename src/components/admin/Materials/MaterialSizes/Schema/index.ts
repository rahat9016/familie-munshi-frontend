import * as Yup from "yup";

export const materialSizeSchema = Yup.object({
  size: Yup.string()
    .trim()
    .required("Size is required")
    .max(30, "At most 30 characters"),
  sortOrder: Yup.number()
    .typeError("Sort order must be a number")
    .integer("Whole numbers only")
    .min(0, "0 or more")
    .required("Sort order is required"),
});

export type MaterialSizeFormType = Yup.InferType<typeof materialSizeSchema>;
