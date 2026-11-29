import * as Yup from "yup";

export const pomSchema = Yup.object({
  code: Yup.string()
    .trim()
    .required("POM number is required")
    .max(20, "POM number can be at most 20 characters"),
  description: Yup.string()
    .trim()
    .required("Description is required")
    .max(200, "Description can be at most 200 characters"),
  image: Yup.string().default(""),
  active: Yup.boolean().default(true),
});

export type PomFormType = Yup.InferType<typeof pomSchema>;
