"use client";

import { STYLE_INDEX } from "../../../data/mockStyleSizeCharts";
import { useSizeChartsOfStyles } from "../../../hooks/useWorkspaceStore";
import { StyleChartOption } from "../types";

const KNOWN = STYLE_INDEX.map((s) => s.style);

/** Every style's size charts: the demo styles plus all styles worked on in this browser. */
export function useStyleChartOptions(): StyleChartOption[] {
  return useSizeChartsOfStyles(KNOWN).map(({ style, chart }) => {
    const known = STYLE_INDEX.find((s) => s.style === style);
    return {
      key: `${style}:${chart.id}`,
      style,
      image: chart.images[0] || (known?.image ?? ""),
      styleType: known?.styleType ?? "Apparel",
      mainClass: known?.mainClass ?? "",
      sizeRangeId: chart.sizeRangeId,
      templateName: chart.templateName,
      chart,
    };
  });
}
