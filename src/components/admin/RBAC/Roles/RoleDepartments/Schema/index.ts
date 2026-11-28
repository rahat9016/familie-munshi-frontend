import * as Yup from "yup";

export const roleDepartmentsSchema = Yup.object({
  allDepartments: Yup.boolean().required(),
  departmentIds: Yup.array(Yup.string().required())
    .required()
    .when("allDepartments", {
      is: false,
      then: (schema) => schema.min(1, "Select at least one department"),
    }),
});

export type RoleDepartmentsFormType = Yup.InferType<
  typeof roleDepartmentsSchema
>;
