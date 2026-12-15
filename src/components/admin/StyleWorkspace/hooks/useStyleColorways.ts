"use client";

import { useAppSelector } from "@/src/lib/redux/hooks";
import { ACTIVE_COLORWAYS } from "../data/mockWorkspaceData";

/** Active colorways of a style; the demo ones until it has its own (Colorways tab). */
export function useStyleColorways(articleId: string) {
  const items = useAppSelector((s) => s.colorway.items);
  const own = Object.values(items).filter((c) => c.articleIds.includes(articleId));
  if (!own.length) return ACTIVE_COLORWAYS;
  return [...new Set(own.filter((c) => c.active).map((c) => c.colorway))];
}
