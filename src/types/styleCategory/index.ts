/**
 * Style category as returned by /categories (list + detail).
 * Belongs to one department. Requests take `isActive`, responses send `active`.
 */
export interface IStyleCategory {
  id: string;
  departmentId: string;
  name: string;
  /** Computed, read-only (0 until the Style module exists). */
  numberOfStyles: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/** POST /categories body. Name unique within its department, max 100. */
export interface IStyleCategoryCreatePayload {
  departmentId: string;
  name: string;
  isActive?: boolean;
}

/** PATCH /categories/{id} body. A different departmentId moves the category. */
export interface IStyleCategoryUpdatePayload {
  departmentId?: string;
  name?: string;
  isActive?: boolean;
}

export interface IStyleCategoryListQuery {
  departmentId?: string;
  search?: string;
  isActive?: boolean;
  /** Starts at 1. */
  page?: number;
  /** Max 100, default 20. */
  size?: number;
}

export const STYLE_CATEGORY_NAME_MAX = 100;

export const isStyleCategoryActive = (c?: IStyleCategory | null) =>
  c?.active !== false;
