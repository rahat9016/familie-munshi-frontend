import * as Yup from "yup";

/** Full desired permission set for the role (may be empty to clear it). */
export const rolePermissionsSchema = Yup.object({
  permissionCodes: Yup.array(Yup.string().required()).required(),
});

export type RolePermissionsFormType = Yup.InferType<
  typeof rolePermissionsSchema
>;
