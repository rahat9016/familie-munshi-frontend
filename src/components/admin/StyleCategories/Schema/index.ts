import { STYLE_CATEGORY_NAME_MAX } from "@/src/types/styleCategory";
import * as Yup from "yup";

export const styleCategorySchema = Yup.object({
  departmentId: Yup.string().trim().required("Department is required"),
  name: Yup.string()
    .trim()
    .required("Category name is required")
    .max(
      STYLE_CATEGORY_NAME_MAX,
      `Category name must be at most ${STYLE_CATEGORY_NAME_MAX} characters`
    ),
  isActive: Yup.boolean().default(true),
});

export type StyleCategoryFormType = Yup.InferType<typeof styleCategorySchema>;
