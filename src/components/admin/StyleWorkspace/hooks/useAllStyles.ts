"use client";

import { useAppSelector } from "@/src/lib/redux/hooks";
import { useMemo } from "react";
import { STYLE_INDEX } from "../data/mockStyleSizeCharts";
import { DEMO_ARTICLES } from "../Properties/utils/styleProperties";
import { ArticleRouteParams } from "../utils/workspaceUtils";
import { useStoredWorkspaces } from "./useWorkspaceStore";

export interface IStyleOption {
  style: string;
  image: string;
  category: string;
  fit: string;
  /** Where it was created; demo styles open from anywhere. */
  route?: Omit<ArticleRouteParams, "articleId">;
}

/** Every style number that exists, newest first. */
export function useAllStyles(): IStyleOption[] {
  const created = useAppSelector((s) => s.styleProperty.items);
  const stored = useStoredWorkspaces();
  return useMemo(() => {
    const pictureOf = (style: string) =>
      stored[style]?.properties?.imageSets?.flatMap((s) => s.media).find((m) => m.kind === "image")?.src;
    const map = new Map<string, IStyleOption>();
    Object.values(created)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .forEach((c) =>
        map.set(c.code, {
          style: c.code,
          image: pictureOf(c.code) ?? "",
          category: c.categoryName,
          fit: stored[c.code]?.properties?.fit ?? "",
          route: { seasonId: c.seasonId, departmentId: c.departmentId, categoryId: c.categoryId },
        })
      );
    DEMO_ARTICLES.forEach((a) =>
      map.set(a.style, { style: a.style, image: pictureOf(a.style) ?? a.image, category: "T-shirts", fit: stored[a.style]?.properties?.fit ?? a.fit })
    );
    STYLE_INDEX.forEach((s) => {
      if (!map.has(s.style)) map.set(s.style, { style: s.style, image: pictureOf(s.style) ?? s.image, category: s.mainClass, fit: "" });
    });
    return [...map.values()];
  }, [created, stored]);
}
