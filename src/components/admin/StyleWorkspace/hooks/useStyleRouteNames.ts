"use client";

import { DEPARTMENTS_QUERY_KEY, departmentEndpoint } from "@/src/components/admin/Departments/utils/departmentFormData";
import { SEASONS_QUERY_KEY, seasonEndpoint } from "@/src/components/admin/Seasons/utils/seasonFormData";
import {
  STYLE_CATEGORIES_QUERY_KEY,
  styleCategoryEndpoint,
} from "@/src/components/admin/StyleCategories/utils/styleCategoryFormData";
import { useGet } from "@/src/hooks/useGet";
import { IDepartment } from "@/src/types/department";
import { ISeason } from "@/src/types/season";
import { IStyleCategory } from "@/src/types/styleCategory";

const SEASONS: Record<string, string> = {
  "0000-dummy": "0000 Dummy",
  "786-summer": "786 NOOS/Summer",
  "786-winter": "786 NOOS/Winter",
  "2027-main": "2027 Main Collection",
  "2028-main": "2028 Main Collection",
};
const DEPARTMENTS: Record<string, string> = {
  women: "Women",
  men: "Men",
  kids: "Kids",
  home: "Home",
  specials: "Specials",
  gifts: "Gifts",
};
const CATEGORIES: Record<string, string> = {
  "t-shirts": "T-Shirt",
  shirts: "Shirts",
  blouses: "Blouses",
  sweatshirts: "Sweatshirts",
};

/** Names behind the ids in a style's URL: from the API, or the old demo ids. */
export function useStyleRouteNames({ seasonId, departmentId, categoryId }: { seasonId: string; departmentId: string; categoryId: string }) {
  const season = useGet<ISeason>(seasonEndpoint(seasonId), [SEASONS_QUERY_KEY, "detail", seasonId], undefined, {
    enabled: !SEASONS[seasonId],
  });
  const department = useGet<IDepartment>(departmentEndpoint(departmentId), [DEPARTMENTS_QUERY_KEY, "detail", departmentId], undefined, {
    enabled: !DEPARTMENTS[departmentId],
  });
  const category = useGet<IStyleCategory>(styleCategoryEndpoint(categoryId), [STYLE_CATEGORIES_QUERY_KEY, "detail", categoryId], undefined, {
    enabled: !CATEGORIES[categoryId],
  });
  return {
    seasonName: SEASONS[seasonId] ?? season.data?.data?.season ?? "Season",
    deptName: DEPARTMENTS[departmentId] ?? department.data?.data?.name ?? "Department",
    categoryName: CATEGORIES[categoryId] ?? category.data?.data?.name ?? "Category",
  };
}
