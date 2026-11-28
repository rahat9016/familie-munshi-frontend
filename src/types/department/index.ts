/**
 * Department as returned by /departments (list + detail).
 * Note: requests take `isActive`, responses send `active`.
 */
export interface IDepartment {
  id: string;
  name: string;
  /** Computed, read-only (0 until the Style module exists). */
  numberOfStyles: number;
  /** Category names only. */
  categories: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/** POST /departments body. Name unique (case-insensitive), max 100. */
export interface IDepartmentCreatePayload {
  name: string;
  isActive?: boolean;
}

/** PATCH /departments/{id} body — only changed fields. */
export interface IDepartmentUpdatePayload {
  name?: string;
  isActive?: boolean;
}

export interface IDepartmentListQuery {
  search?: string;
  isActive?: boolean;
  /** Starts at 1. */
  page?: number;
  /** Max 100, default 20. */
  size?: number;
}

export const DEPARTMENT_NAME_MAX = 100;

export const isDepartmentActive = (d?: IDepartment | null) =>
  d?.active !== false;
