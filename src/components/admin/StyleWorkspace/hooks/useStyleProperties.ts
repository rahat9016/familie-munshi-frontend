"use client";

import { IStyleProperty } from "@/src/lib/redux/features/styleProperty/stylePropertyTypes";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { IStyleProperties } from "@/src/types/styleProperties";
import { useCallback, useMemo } from "react";
import { syncImageSheets } from "../Properties/utils/imageSets";
import { defaultProperties } from "../Properties/utils/styleProperties";
import { IStyleWorkspace, updateWorkspace, useWorkspace } from "./useWorkspaceStore";

export type PropertiesPatch =
  | Partial<IStyleProperties>
  | ((p: IStyleProperties) => Partial<IStyleProperties>);

export const resolveProperties = (
  articleId: string,
  ws: Pick<IStyleWorkspace, "properties">,
  created?: IStyleProperty
): IStyleProperties => ({ ...defaultProperties(articleId, created), ...ws.properties });

/** Properties page values of a style + a function that saves changes. */
export function useStyleProperties(articleId: string) {
  const { properties } = useWorkspace(articleId);
  const created = useAppSelector((s) => s.styleProperty.items[articleId]);
  const p = useMemo(() => resolveProperties(articleId, { properties }, created), [articleId, properties, created]);

  const change = useCallback(
    (patch: PropertiesPatch) =>
      updateWorkspace(articleId, (ws) => {
        const current = resolveProperties(articleId, ws, created);
        const next = typeof patch === "function" ? patch(current) : patch;
        return {
          properties: { ...ws.properties, ...next },
          ...(next.imageSets && { imageSheets: syncImageSheets(ws.imageSheets, current.imageSets, next.imageSets) }),
        };
      }),
    [articleId, created]
  );

  return { p, change, created };
}
