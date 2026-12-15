"use client";

import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { DEFAULT_TEMPLATE_NAME, STYLE_INDEX } from "../data/mockStyleSizeCharts";

/** Size chart template and size range chosen for a style on its Properties page. */
export function useStyleSizeSetup(articleId: string) {
  const { templates, ranges } = useSizeChartStore();
  const property = useAppSelector((s) => s.styleProperty.items[articleId]);
  const known = STYLE_INDEX.find((s) => s.style === articleId);

  const templateName = property ? property.sizeChartTemplate : (known?.templateName ?? DEFAULT_TEMPLATE_NAME);
  const template = templates.find((t) => t.name === templateName);
  const range =
    ranges.find((r) => r.id === (template?.sizeRangeId ?? known?.sizeRangeId)) ??
    ranges.find((r) => r.name === "Letter Size") ??
    ranges[0];

  return {
    templateName,
    template,
    range,
    branch: property ? property.assignedBranchName : "Dhaka, BD01",
    supplier: property ? property.supplierId : "Square",
  };
}

export type StyleSizeSetup = ReturnType<typeof useStyleSizeSetup>;
