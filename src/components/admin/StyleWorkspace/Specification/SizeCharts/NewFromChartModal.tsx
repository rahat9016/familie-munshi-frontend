"use client";

import Thumb from "@/src/components/admin/SizeChart/shared/Thumb";
import { rangeSizesLabel } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import PickerModal from "../../shared/PickerModal";
import { NewFromChartModalProps } from "./types";
import { rangeMismatch } from "./utils/styleSizeChart";

/** Copy size charts of other styles (same size range only). */
export default function NewFromChartModal({ options, ranges, range, onSave, onClose }: NewFromChartModalProps) {
  const rangeOf = (id: string) => ranges.find((r) => r.id === id);
  return (
    <PickerModal
      open
      title="New from Size Chart"
      description={
        <>
          Search the article number, tick it and Save. Only charts with this style&apos;s size range (
          <b>{range?.name ?? "—"}</b>) can be picked.
        </>
      }
      rows={options}
      rowKey={(o) => o.key}
      searchText={(o) => `${o.style} ${o.chart.number} ${o.mainClass} ${o.chart.info.description}`}
      disabledReason={(o) => rangeMismatch(range?.id, o.chart.sizeRangeId, rangeOf(o.chart.sizeRangeId)?.name)}
      columns={[
        { header: "Style", render: (o) => o.style },
        { header: "Image", render: (o) => <Thumb src={o.image} alt={o.style} className="size-12" /> },
        { header: "Size Chart", render: (o) => o.chart.number },
        { header: "Style Type", render: (o) => o.styleType },
        { header: "Main Class", render: (o) => o.mainClass },
        { header: "Size Range", render: (o) => rangeOf(o.chart.sizeRangeId)?.name },
        { header: "Sizes", render: (o) => rangeSizesLabel(rangeOf(o.chart.sizeRangeId)) },
        { header: "Size Chart Template", render: (o) => o.chart.templateName },
      ]}
      onSave={(picked) => onSave(picked.map((o) => o.chart))}
      onClose={onClose}
    />
  );
}
