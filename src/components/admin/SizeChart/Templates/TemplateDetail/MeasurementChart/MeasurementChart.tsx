"use client";

import {
  IMeasurementRow,
  IPom,
  ISizeChartTemplate,
  ITemplateInfo,
} from "@/src/types/sizeChart";
import { useState } from "react";
import { toast } from "react-toastify";
import { useSizeChartStore } from "../../../hooks/useSizeChartStore";
import { newId } from "../../../utils/sizeChartUtils";
import { ChartSource, TemplatePatchProps } from "../types";
import AddFromChartModal from "./AddFromChartModal";
import AddFromPomModal from "./AddFromPomModal";
import ChartImages from "./ChartImages";
import PomRowsTable from "./PomRowsTable";
import TemplateInfoPanel from "./TemplateInfoPanel";

const fromPom = (p: IPom): IMeasurementRow => ({
  id: newId("mr"),
  kind: "pom",
  pomId: p.id,
  pomCode: p.code,
  description: p.description,
  specialDescription: "",
  comment: "",
  aiConnect: false,
  values: {},
});

/** Template = POM + Special Description + Comment + Size Range. */
export default function MeasurementChart({
  template,
  onPatch,
}: TemplatePatchProps) {
  const { ranges, poms, templates } = useSizeChartStore();
  const range = ranges.find((r) => r.id === template.sizeRangeId);
  const [pomPicker, setPomPicker] = useState(false);
  const [chartSource, setChartSource] = useState<ChartSource>();

  // "Size Chart" = approved (finalized) charts; "Template" = every template.
  const others = templates.filter((t) => t.id !== template.id);
  const chartChoices =
    chartSource === "chart"
      ? others.filter((t) => t.status === "Approved")
      : others;

  const setRows = (rows: IMeasurementRow[]) => onPatch({ rows });

  const onInfoChange = (field: keyof ITemplateInfo, value: string) =>
    onPatch({ info: { ...template.info, [field]: value } });

  const addPoms = (picked: IPom[]) => {
    setRows([...template.rows, ...picked.map(fromPom)]);
    toast.success(`${picked.length} POM row(s) added`);
    setPomPicker(false);
  };

  const addFromChart = (source: ISizeChartTemplate, picked: IMeasurementRow[]) => {
    const copies = picked.map((r) => ({
      ...structuredClone(r),
      id: newId("mr"),
    }));
    setRows([...template.rows, ...copies]);
    toast.success(`${copies.length} row(s) added from ${source.name}`);
    setChartSource(undefined);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 rounded-lg border border-light-dark bg-white p-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ChartImages template={template} onPatch={onPatch} />
        <div className="flex flex-col justify-center gap-2 rounded-lg bg-light/50 p-4 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary-gary">
            GPR Description
          </p>
          <p className="whitespace-pre-line text-secondary">
            {template.gprDescription || "—"}
          </p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-secondary-gary">
            GPR History
          </p>
          <p className="text-secondary">{template.gprHistory || "—"}</p>
        </div>
      </div>

      <TemplateInfoPanel
        template={template}
        range={range}
        onPatch={onPatch}
        onInfoChange={onInfoChange}
      />

      <PomRowsTable
        template={template}
        range={range}
        poms={poms}
        onRowsChange={setRows}
        onAddFromPom={() => setPomPicker(true)}
        onAddFromChart={setChartSource}
      />

      <AddFromPomModal
        isOpen={pomPicker}
        poms={poms}
        usedPomIds={template.rows.flatMap((r) => (r.pomId ? [r.pomId] : []))}
        onAdd={addPoms}
        onClose={() => setPomPicker(false)}
      />

      <AddFromChartModal
        source={chartSource}
        templates={chartChoices}
        onAdd={addFromChart}
        onClose={() => setChartSource(undefined)}
      />
    </div>
  );
}
