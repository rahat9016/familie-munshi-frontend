import { IRolePermissions } from "@/src/types/role";
import { ROLES_ENDPOINT, ROLES_QUERY_KEY } from "../../utils/roleFormData";
import { RolePermissionsFormType } from "../Schema";

export const PERMISSION_TREE_ENDPOINT = "/permissions/tree";
export const PERMISSION_TREE_QUERY_KEY = ["permissions", "tree"];

/** GET / POST / PUT /system/roles/{id}/permissions */
export const rolePermissionsEndpoint = (roleId: string) =>
  `${ROLES_ENDPOINT}/${roleId}/permissions`;

export const rolePermissionsQueryKey = (roleId: string) => [
  ROLES_QUERY_KEY,
  "permissions",
  roleId,
];

/** POST accepts at most 100 codes per call. */
export const MAX_CODES_PER_REQUEST = 100;

/** Codes the role already holds (GET /system/roles/{id}/permissions). */
export const toAssignedCodes = (item?: IRolePermissions): Set<string> =>
  new Set(
    (item?.permissions ?? []).flatMap((g) => g.permissions.map((p) => p.name))
  );

/** Form holds the role's FULL desired set, starting from what it has. */
export const toFormValues = (
  item?: IRolePermissions
): RolePermissionsFormType => ({
  permissionCodes: Array.from(toAssignedCodes(item)),
});

const normalize = (codes: string[]) =>
  Array.from(new Set(codes.map((c) => c.trim().toUpperCase())));

/** Desired set vs current → what to add / remove. */
export const toPermissionDiff = (
  data: RolePermissionsFormType,
  assigned: Set<string>
) => {
  const next = normalize(data.permissionCodes);
  const nextSet = new Set(next);
  return {
    next,
    added: next.filter((c) => !assigned.has(c)),
    removed: Array.from(assigned).filter((c) => !nextSet.has(c)),
  };
};

/** "PRODUCT_CLASSIFICATION" → "Product Classification" */
export const formatModule = (module: string) =>
  module
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
