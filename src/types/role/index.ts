import { IPermissionTreeGroup } from "@/src/types/permission";

export type RoleScope = "PLATFORM" | "BRANCH" | string;

/** Role as returned by /api/v1/system/roles (list + detail). */
export interface IRole {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  /** true = built-in system role, false = custom role. */
  isSystem: boolean;
  scope?: RoleScope | null;
  branch?: { id: string; name: string } | null;
  createdAt?: string;
  updatedAt?: string;
  actions?: string;
}

/** POST /system/roles body. */
export interface IRolePayload {
  name: string;
  description?: string;
}

/** POST (add, 1–100 codes) / PUT (replace full set) /system/roles/{id}/permissions body. */
export interface IRolePermissionsPayload {
  permissionCodes: string[];
}

/**
 * GET/POST /system/roles/{id}/permissions response — role's FULL tree.
 * POST is additive; no endpoint removes a permission yet.
 */
export interface IRolePermissions {
  roleId: string;
  permissions: IPermissionTreeGroup[];
}

/**
 * PUT /system/roles/{id}/departments body. Replaces the whole list.
 * `departmentIds` required + non-empty when `allDepartments` is false.
 */
export interface IRoleDepartmentsPayload {
  allDepartments: boolean;
  departmentIds?: string[];
}

/** GET/PUT /system/roles/{id}/departments response. `departments` is [] when allDepartments. */
export interface IRoleDepartments {
  roleId: string;
  allDepartments: boolean;
  departments: { id: string; name: string }[];
}

/** Branch roles require a branchId when assigned to a new user. */
export const isBranchRole = (role?: IRole | null) => role?.scope === "BRANCH";
