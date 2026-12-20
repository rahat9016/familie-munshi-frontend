export const SEARCH_TYPES = [
  "Color Specification",
  "Factory",
  "Inspection",
  "Material",
  "Print Design",
  "Sample",
  "Season",
  "Size Chart Template",
  "Style",
  "SubDivision",
  "Supplier",
  "Supplier PO",
] as const;
export type SearchType = (typeof SEARCH_TYPES)[number];

export const SEARCH_SCOPES = ["All", "This style"] as const;
export type SearchScope = (typeof SEARCH_SCOPES)[number];

/** Types that belong to a style, so "This style" narrows them down. */
export const STYLE_BOUND: SearchType[] = ["Inspection", "Sample", "Supplier PO"];

export interface SearchHit {
  key: string;
  title: string;
  detail: string;
  href: string;
  /** Color chip shown before the title (colorways). */
  swatch?: string;
}
