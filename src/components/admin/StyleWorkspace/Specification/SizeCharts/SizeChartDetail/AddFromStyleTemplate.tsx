"use client";

import { rangeColumns } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { IMeasurementRow } from "@/src/types/sizeChart";
import { Check } from "lucide-react";
import PickerModal from "../../../shared/PickerModal";
import { AddFromStyleTemplateProps } from "../types";

/**
 * POMs of the size chart template picked on the style's Properties page:
 * tick the ones needed, Save appends them to this chart.
 */
export default function AddFromStyleTemplate({
  template,
  templateName,
  range,
  chartRows,
  onAdd,
  onClose,
}: AddFromStyleTemplateProps) {
  const sizes = rangeColumns(range);
  const hasLength = !!range?.selection.Length.length;
  const sameRange = !template || template.sizeRangeId === range?.id;
  const inChart = (r: IMeasurementRow) => !!r.pomId && chartRows.some((c) => c.pomId === r.pomId);

  const description = !templateName
    ? "No size chart template is selected on this style's Properties page. Pick one there first."
    : !template
      ? `The size chart template "${templateName}" no longer exists. Pick another one on the Properties page.`
      : sameRange
        ? "POMs of the size chart template selected on this style's Properties page. Tick the ones to add, then Save."
        : "POMs of the size chart template selected on this style's Properties page. Its size range differs from this chart's, so values copy only for the sizes both share.";

  return (
    <PickerModal
      open
      title={template ? `New from Size Chart Template · ${template.name}` : "New from Size Chart Template"}
      description={description}
      rows={template?.rows ?? []}
      rowKey={(r) => r.id}
      searchText={(r) => `${r.pomCode} ${r.description} ${r.specialDescription}`}
      columns={[
        { header: "Dim", render: (r) => <b>{r.pomCode}</b> },
        {
          header: "Description",
          render: (r) => (r.kind === "divider" ? <b>{r.description || "Section"} (divider)</b> : r.description),
        },
        { header: "Special Description", render: (r) => r.specialDescription },
        { header: "Comment", render: (r) => r.comment },
        ...(hasLength ? [{ header: "Length", render: (r: IMeasurementRow) => r.length }] : []),
        ...sizes.map((size) => ({
          header: size,
          className: size === range?.defaultSize ? "bg-secondary/10 text-center" : "text-center",
          render: (r: IMeasurementRow) => r.values[size],
        })),
        {
          header: "In chart",
          render: (r) => inChart(r) && <Check aria-label="Already in this chart" className="size-4 text-emerald-600" />,
        },
      ]}
      onSave={(picked) =>
        onAdd(
          sameRange
            ? picked
            : picked.map((r) => ({
                ...r,
                values: Object.fromEntries(Object.entries(r.values).filter(([size]) => sizes.includes(size))),
              }))
        )
      }
      onClose={onClose}
    />
  );
}
