"use client";

import { rangeSizesLabel } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import PickerModal from "../../shared/PickerModal";
import { NewFromTemplateModalProps } from "./types";

/** Start from the size chart template chosen on the style's Properties page. */
export default function NewFromTemplateModal({ templates, ranges, selected, onSave, onClose }: NewFromTemplateModalProps) {
  const rangeOf = (id: string) => ranges.find((r) => r.id === id);
  return (
    <PickerModal
      open
      single
      title="New from Size Chart Template"
      description={
        selected
          ? "The size chart template selected on this style's Properties page."
          : "No size chart template is selected on this style's Properties page, so every template is listed."
      }
      rows={selected ? [selected] : templates}
      initialSelected={selected ? [selected.id] : []}
      rowKey={(t) => t.id}
      searchText={selected ? undefined : (t) => `${t.name} ${t.category} ${t.fit}`}
      columns={[
        { header: "Size Chart", render: (t) => t.name },
        { header: "Description", render: (t) => t.info.description },
        { header: "Pattern", render: (t) => t.info.pattern },
        { header: "Size Range", render: (t) => rangeOf(t.sizeRangeId)?.name },
        { header: "Selected Sizes", render: (t) => rangeSizesLabel(rangeOf(t.sizeRangeId)) },
        { header: "Base Size", render: (t) => rangeOf(t.sizeRangeId)?.defaultSize },
        { header: "Grade Rule Template", render: (t) => t.info.gradeRuleTemplate },
        { header: "Status", render: (t) => t.status },
      ]}
      onSave={([t]) => onSave(t)}
      onClose={onClose}
    />
  );
}
