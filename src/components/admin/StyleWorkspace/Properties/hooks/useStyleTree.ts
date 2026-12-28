"use client";

import { useClassificationTreeData, useNavigationRoots } from "@/src/components/layout/rootLayout/Header/useNavigation";
import { IClassificationStep } from "@/src/types/styleProperties";
import { useMemo } from "react";
import { indexTree, sameName } from "../utils/classificationPicks";

/**
 * Live category tree of the style's group (Damen, Herren, …): the first step
 * of its Classification, else the first group. Same request as the header.
 */
export function useStyleTree(group?: IClassificationStep) {
  const { roots, isLoading: rootsLoading } = useNavigationRoots();
  const root = roots.find((r) => r.id === group?.id) ?? roots.find((r) => sameName(r.name, group?.name)) ?? roots[0];
  const { tree, isLoading } = useClassificationTreeData(root?.id);
  const nodes = useMemo(() => indexTree(tree), [tree]);
  return { tree, nodes, isLoading: rootsLoading || isLoading };
}
