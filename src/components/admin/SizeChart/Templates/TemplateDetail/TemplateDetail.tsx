"use client";

import { useUrlTab } from "@/src/hooks/useUrlParam";
import { cn } from "@/src/lib/utils";
import { ISizeChartTemplate } from "@/src/types/sizeChart";
import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import {
  sizeChartActions,
  useSizeChartStore,
} from "../../hooks/useSizeChartStore";
import { SIZE_CHART_ROUTE } from "../../utils/sizeChartUtils";
import { STATUS_BADGE } from "../utils/templateFormData";
import TemplateDocuments from "./Documents/TemplateDocuments";
import MeasurementChart from "./MeasurementChart/MeasurementChart";
import SizeChartExportButtons from "./SizeChartExportButtons";
import { TemplateDetailTab } from "./types";

const TABS: { key: TemplateDetailTab; label: string }[] = [
  { key: "chart", label: "Measurement Chart" },
  { key: "documents", label: "Document" },
];

const TAB_KEYS = TABS.map((t) => t.key);

/** One template: Measurement Chart + Document portal. Edits save instantly. */
export default function TemplateDetailPage({
  templateId,
}: {
  templateId: string;
}) {
  const { templates, ranges } = useSizeChartStore();
  const template = templates.find((t) => t.id === templateId);
  const range = ranges.find((r) => r.id === template?.sizeRangeId);
  const [tab, setTab] = useUrlTab("tab", TAB_KEYS);

  if (!template) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-light-dark bg-white p-16 text-center">
        <SearchX className="size-10 text-secondary-gary" />
        <p className="text-secondary">Size chart template not found.</p>
        <Link
          href={SIZE_CHART_ROUTE}
          className="text-sm text-primary underline"
        >
          Back to templates
        </Link>
      </div>
    );
  }

  const onPatch = (patch: Partial<ISizeChartTemplate>) =>
    sizeChartActions.updateTemplate(template.id, patch);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-light-dark bg-white px-5 py-4 md:flex-row md:items-center">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href={SIZE_CHART_ROUTE}
            aria-label="Back to templates"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-light-dark text-secondary-gary hover:text-primary"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-secondary-gary">
              {template.category} · {template.fit} · {template.division}
            </p>
            <h1 className="truncate text-xl font-semibold text-secondary">
              {template.name}
            </h1>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
              STATUS_BADGE[template.status]
            )}
          >
            {template.status}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Template sections"
          className="flex gap-6 md:ml-auto"
        >
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "border-b-2 pb-1 text-lg font-semibold transition-colors",
                tab === t.key
                  ? "border-primary text-primary"
                  : "border-transparent text-secondary hover:text-primary"
              )}
            >
              {t.label}
              {t.key === "documents" && template.documents.length > 0 && (
                <span className="ml-1.5 rounded-full bg-light px-1.5 py-0.5 align-middle text-[11px] font-medium text-secondary-gary">
                  {template.documents.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === "chart" && (
          <div className="md:border-l md:border-light-dark md:pl-4">
            <SizeChartExportButtons template={template} range={range} />
          </div>
        )}
      </div>

      {tab === "chart" ? (
        <MeasurementChart template={template} onPatch={onPatch} />
      ) : (
        <TemplateDocuments
          documents={template.documents}
          onChange={(documents) => onPatch({ documents })}
        />
      )}
    </div>
  );
}
