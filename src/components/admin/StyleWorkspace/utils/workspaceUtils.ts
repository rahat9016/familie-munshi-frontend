import { format, isValid, parseISO } from "date-fns";

export const ARTICLE_BASE = "/admin/product-development";

export interface ArticleRouteParams {
  seasonId: string;
  departmentId: string;
  categoryId: string;
  articleId: string;
}

export const articleRoute = (p: ArticleRouteParams, tab?: string) =>
  `${ARTICLE_BASE}/${p.seasonId}/${p.departmentId}/${p.categoryId}/${p.articleId}${
    tab ? `?tab=${encodeURIComponent(tab)}` : ""
  }`;

export const colorwayRoute = (p: ArticleRouteParams, code: string) =>
  `${ARTICLE_BASE}/${p.seasonId}/${p.departmentId}/${p.categoryId}/${p.articleId}/colorway/${encodeURIComponent(code)}`;

export const canvasRoute = (p: ArticleRouteParams, reviewId: string) =>
  `${ARTICLE_BASE}/${p.seasonId}/${p.departmentId}/${p.categoryId}/${p.articleId}/canvas/${reviewId}`;

/** `yyyy-MM-dd` or ISO → "6/8/2026"; "" when empty. */
export const shortDate = (value?: string) => {
  if (!value) return "";
  const d = parseISO(value);
  return isValid(d) ? format(d, "M/d/yyyy") : value;
};

export const dateTime = (value?: string) => {
  if (!value) return "";
  const d = parseISO(value);
  return isValid(d) ? format(d, "M/d/yyyy, h:mm a") : value;
};

export const toOptions = (values: readonly string[]) =>
  values.map((v) => ({ label: v, value: v }));

/** Several picked values kept in one text field: "S, M, L". */
export const joinList = (values: string[]) => values.join(", ");
export const splitList = (text: string) =>
  text
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
