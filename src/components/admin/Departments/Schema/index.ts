import { DEPARTMENT_NAME_MAX } from "@/src/types/department";
import * as Yup from "yup";

export const departmentSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Department name is required")
    .max(
      DEPARTMENT_NAME_MAX,
      `Department name must be at most ${DEPARTMENT_NAME_MAX} characters`
    ),
  isActive: Yup.boolean().default(true),
});

export type DepartmentFormType = Yup.InferType<typeof departmentSchema>;
