import {
  isStyleCategoryActive,
  IStyleCategory,
  IStyleCategoryCreatePayload,
  IStyleCategoryUpdatePayload,
} from "@/src/types/styleCategory";
import { PRODUCT_DEVELOPMENT_ROUTE } from "../../Departments/utils/departmentFormData";
import { StyleCategoryFormType } from "../Schema";

/** Root key — invalidating it refreshes every category query. */
export const STYLE_CATEGORIES_QUERY_KEY = "style-categories";
export const STYLE_CATEGORIES_ENDPOINT = "/categories";

export const styleCategoryEndpoint = (id: string) =>
  `${STYLE_CATEGORIES_ENDPOINT}/${id}`;

/** Season → department → category drill-down (lists the category's styles). */
export const styleCategoryRoute = (
  seasonId: string,
  departmentId: string,
  categoryId: string
) => `${PRODUCT_DEVELOPMENT_ROUTE}/${seasonId}/${departmentId}/${categoryId}`;

/** Entity → form defaults (create when `item` is omitted). */
export const toFormValues = (
  item?: IStyleCategory,
  departmentId = ""
): StyleCategoryFormType => ({
  departmentId: item?.departmentId ?? departmentId,
  name: item?.name ?? "",
  isActive: item ? isStyleCategoryActive(item) : true,
});

export const toCreatePayload = (
  data: StyleCategoryFormType
): IStyleCategoryCreatePayload => ({
  departmentId: data.departmentId,
  name: data.name.trim(),
  isActive: data.isActive,
});

/** PATCH body: only changed fields. */
export const toUpdatePayload = (
  original: IStyleCategory,
  data: StyleCategoryFormType
): IStyleCategoryUpdatePayload => {
  const body: IStyleCategoryUpdatePayload = {};
  const name = data.name.trim();
  if (name && name !== original.name) body.name = name;
  if (data.isActive !== isStyleCategoryActive(original))
    body.isActive = data.isActive;
  return body;
};
