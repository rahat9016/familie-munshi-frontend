import { StatusType } from "@/src/types/common/common";
import {
  IDepartment,
  IDepartmentCreatePayload,
  IDepartmentUpdatePayload,
  isDepartmentActive,
} from "@/src/types/department";
import { DepartmentFormType } from "../Schema";

/** Root key — invalidating it refreshes every department query. */
export const DEPARTMENTS_QUERY_KEY = "departments";
export const DEPARTMENTS_ENDPOINT = "/departments";

export const PRODUCT_DEVELOPMENT_ROUTE = "/admin/product-development";

export const departmentEndpoint = (id: string) =>
  `${DEPARTMENTS_ENDPOINT}/${id}`;

/** Season → department drill-down (lists the department's categories). */
export const departmentRoute = (seasonId: string, departmentId: string) =>
  `${PRODUCT_DEVELOPMENT_ROUTE}/${seasonId}/${departmentId}`;

/** Table status filter (redux `filter.sortBy`) → `isActive` query param. */
export const toIsActiveParam = (sortBy?: string) =>
  sortBy === StatusType.ACTIVE
    ? true
    : sortBy === StatusType.INACTIVE
    ? false
    : undefined;

/** Entity → form defaults (create when `item` is omitted). */
export const toFormValues = (item?: IDepartment): DepartmentFormType => ({
  name: item?.name ?? "",
  isActive: item ? isDepartmentActive(item) : true,
});

export const toCreatePayload = (
  data: DepartmentFormType
): IDepartmentCreatePayload => ({
  name: data.name.trim(),
  isActive: data.isActive,
});

/** PATCH body: only changed fields. */
export const toUpdatePayload = (
  original: IDepartment,
  data: DepartmentFormType
): IDepartmentUpdatePayload => {
  const body: IDepartmentUpdatePayload = {};
  const name = data.name.trim();
  if (name && name !== original.name) body.name = name;
  if (data.isActive !== isDepartmentActive(original))
    body.isActive = data.isActive;
  return body;
};
