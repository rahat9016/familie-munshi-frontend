"use client";

import { useAppSelector } from "@/src/lib/redux/hooks";
import { useMemo } from "react";

/**
 * The style's active colorways (Style → Colorways → Active), in the order
 * given. A BOM shows a column only for these; unticking one hides it
 * (review 21.12.2026). `fallback` is used while the style has no colorways.
 */
export function useActiveColorways(articleId: string, fallback: string[] = []) {
  const items = useAppSelector((s) => s.colorway.items);
  return useMemo(() => {
    const ofStyle = Object.values(items).filter((c) => c.articleIds.includes(articleId));
    if (!ofStyle.length) return fallback;
    return [...new Set(ofStyle.filter((c) => c.active).map((c) => c.colorway))];
  }, [items, articleId, fallback]);
}
