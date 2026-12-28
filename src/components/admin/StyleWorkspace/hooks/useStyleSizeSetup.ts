"use client";

import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { useMemo } from "react";
import { sizesOfRange } from "../Properties/utils/styleSizes";
import { useStyleProperties } from "./useStyleProperties";

/** Size chart template, size range and sizes chosen for a style on its Properties page. */
export function useStyleSizeSetup(articleId: string) {
  const { templates, ranges } = useSizeChartStore();
  const { p } = useStyleProperties(articleId);

  const template = templates.find((t) => t.name === p.sizeChartTemplate);
  const range =
    ranges.find((r) => r.id === (p.sizeRangeId || template?.sizeRangeId)) ??
    ranges.find((r) => r.name === "Letter Size") ??
    ranges[0];

  const sizes = useMemo(() => p.sizes ?? sizesOfRange(range), [p.sizes, range]);
  /** Sizes were set for this style (picked, or by its size range / template), not only the fallback range. */
  const defined = !!(p.sizes || p.sizeRangeId || template);

  return {
    templateName: p.sizeChartTemplate,
    template,
    range,
    sizes,
    defined,
    branch: p.assignedBranch,
    supplier: p.supplier,
  };
}

export type StyleSizeSetup = ReturnType<typeof useStyleSizeSetup>;
