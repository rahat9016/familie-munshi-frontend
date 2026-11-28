import { IRoleDepartments, IRoleDepartmentsPayload } from "@/src/types/role";
import { ROLES_ENDPOINT, ROLES_QUERY_KEY } from "../../utils/roleFormData";
import { RoleDepartmentsFormType } from "../Schema";

/** GET / PUT /system/roles/{id}/departments */
export const roleDepartmentsEndpoint = (roleId: string) =>
  `${ROLES_ENDPOINT}/${roleId}/departments`;

export const roleDepartmentsQueryKey = (roleId: string) => [
  ROLES_QUERY_KEY,
  "departments",
  roleId,
];

/** Department picker options: GET /departments (size max 100). */
export const DEPARTMENT_OPTIONS_PARAMS = { isActive: true, page: 1, size: 100 };

/** API → form defaults. New roles start with allDepartments = true. */
export const toFormValues = (
  item?: IRoleDepartments
): RoleDepartmentsFormType => ({
  allDepartments: item?.allDepartments ?? true,
  departmentIds: item?.departments.map((d) => d.id) ?? [],
});

/** PUT body — always the full list (endpoint replaces). */
export const toPayload = (
  data: RoleDepartmentsFormType
): IRoleDepartmentsPayload =>
  data.allDepartments
    ? { allDepartments: true }
    : {
        allDepartments: false,
        departmentIds: Array.from(new Set(data.departmentIds)),
      };
