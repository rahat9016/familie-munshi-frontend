"use client";

import Thumb from "@/src/components/admin/SizeChart/shared/Thumb";
import { rangeColumns, rangeSizesLabel } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { useState } from "react";
import PickerModal from "../../../shared/PickerModal";
import StatusPill from "../../../shared/StatusPill";
import { dateTime } from "../../../utils/workspaceUtils";
import { AddFromStyleChartProps, StyleChartOption } from "../types";
import { rangeMismatch } from "../utils/styleSizeChart";

/**
 * POMs from another size chart. Step 1: pick the chart ("Finish" takes all its
 * rows). Step 2 ("Next"): tick only the rows needed.
 */
export default function AddFromStyleChart({ options, range, ranges, onAdd, onClose }: AddFromStyleChartProps) {
  const [source, setSource] = useState<StyleChartOption>();
  const [entered, setEntered] = useState(false);
  const rangeOf = (id: string) => ranges.find((r) => r.id === id);

  if (source && entered) {
    const hasLength = !!range?.selection.Length.length;
    return (
      <PickerModal
        key={source.key}
        open
        title={`New from Size Chart · ${source.chart.number}`}
        description="Tick the POMs to add, then Finish."
        rows={source.chart.rows}
        rowKey={(r) => r.id}
        searchText={(r) => `${r.pomCode} ${r.description} ${r.specialDescription}`}
        saveLabel="Finish"
        onBack={() => setEntered(false)}
        columns={[
          { header: "Dim", render: (r) => <b>{r.pomCode}</b> },
          {
            header: "Description",
            render: (r) => (r.kind === "divider" ? <b>{r.description || "Section"} (divider)</b> : r.description),
          },
          { header: "Special Description", render: (r) => r.specialDescription },
          { header: "Comment", render: (r) => r.comment },
          ...(hasLength ? [{ header: "Length", render: (r: { length?: string }) => r.length }] : []),
          ...rangeColumns(range).map((size) => ({
            header: size,
            className: size === range?.defaultSize ? "bg-secondary/10 text-center" : "text-center",
            render: (r: { values: Record<string, string> }) => r.values[size],
          })),
        ]}
        onSave={(rows) => onAdd(source.chart, rows)}
        onClose={onClose}
      />
    );
  }

  return (
    <PickerModal
      key="charts"
      open
      single
      title="New from Size Chart"
      description={
        <>
          Search the article number and pick a chart. <b>Next</b> lets you choose POMs, <b>Finish</b> takes all of them.
        </>
      }
      rows={options}
      initialSelected={source ? [source.key] : []}
      rowKey={(o) => o.key}
      searchText={(o) => `${o.style} ${o.chart.number} ${o.mainClass} ${o.chart.info.description}`}
      disabledReason={(o) =>
        rangeMismatch(range?.id, o.chart.sizeRangeId, rangeOf(o.chart.sizeRangeId)?.name) ??
        (o.chart.rows.length ? undefined : "This chart has no POMs yet")
      }
      saveLabel="Finish"
      extraAction={{
        label: "Next",
        onClick: ([o]) => {
          setSource(o);
          setEntered(true);
        },
      }}
      columns={[
        { header: "Style", render: (o) => o.style },
        { header: "Image", render: (o) => <Thumb src={o.image} alt={o.style} className="size-12" /> },
        { header: "Main Class", render: (o) => o.mainClass },
        { header: "Size Chart", render: (o) => o.chart.number },
        { header: "Description", render: (o) => o.chart.info.description },
        { header: "Phase", render: (o) => o.chart.phase },
        { header: "State", render: (o) => <StatusPill value={o.chart.state} /> },
        { header: "State Modified Date", render: (o) => dateTime(o.chart.stateModifiedAt) },
        { header: "Size Range", render: (o) => rangeOf(o.chart.sizeRangeId)?.name },
        { header: "Selected Sizes", render: (o) => rangeSizesLabel(rangeOf(o.chart.sizeRangeId)) },
        { header: "Base Size", render: (o) => rangeOf(o.chart.sizeRangeId)?.defaultSize },
        { header: "Size Chart Template", render: (o) => o.chart.templateName },
      ]}
      onSave={([o]) => onAdd(o.chart, o.chart.rows)}
      onClose={onClose}
    />
  );
}
