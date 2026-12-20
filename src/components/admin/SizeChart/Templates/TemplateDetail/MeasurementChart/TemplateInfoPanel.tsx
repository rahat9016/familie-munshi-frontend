"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { Textarea } from "@/src/components/ui/textarea";
import { cn } from "@/src/lib/utils";
import {
  ITemplateInfo,
  TEMPLATE_STATUSES,
  TemplateStatus,
} from "@/src/types/sizeChart";
import Link from "next/link";
import { ReactNode, useState } from "react";
import InlineTextCell from "../../../shared/InlineTextCell";
import { rangeSizes, sizeRangeRoute } from "../../../utils/sizeChartUtils";
import { STATUS_BADGE } from "../../utils/templateFormData";
import { TemplateInfoPanelProps } from "../types";

function Row({
  label,
  emphasis = false,
  children,
}: {
  label: string;
  emphasis?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] items-center gap-2 border-b border-light-dark/60 py-1 last:border-b-0">
      <dt
        className={cn(
          "text-xs",
          emphasis
            ? "text-sm font-semibold text-secondary"
            : "font-medium text-secondary-gary"
        )}
      >
        {label}
      </dt>
      <dd className="min-w-0 text-sm text-secondary">{children}</dd>
    </div>
  );
}

const ReadOnly = ({ children }: { children: ReactNode }) => (
  <span className="block truncate px-2 py-1.5">{children || "—"}</span>
);

/** Header block of the measurement chart — every text field edits inline. */
export default function TemplateInfoPanel({
  template,
  range,
  onPatch,
  onInfoChange,
  styleChart,
}: TemplateInfoPanelProps) {
  const { info } = template;
  const [comments, setComments] = useState(info.comments);
  const [syncedComments, setSyncedComments] = useState(info.comments);
  if (syncedComments !== info.comments) {
    setSyncedComments(info.comments);
    setComments(info.comments);
  }

  const field = (key: keyof ITemplateInfo, placeholder = "—") => (
    <InlineTextCell
      value={info[key]}
      placeholder={placeholder}
      maxLength={120}
      disabled={styleChart?.locked}
      ariaLabel={key}
      onCommit={(v) => onInfoChange(key, v)}
    />
  );

  return (
    <div className="grid gap-x-6 gap-y-2 rounded-lg border border-light-dark bg-white p-4 lg:grid-cols-2 2xl:grid-cols-4">
      <dl>
        <Row label="Pattern" emphasis>
          {field("pattern")}
        </Row>
        <Row label="Style">{styleChart ? <ReadOnly>{info.style}</ReadOnly> : field("style")}</Row>
        <Row label="Timeschedule Theme">
          {styleChart ? (
            // Comes from the style's Properties page; opens it read-only.
            styleChart.timeSchedule ? (
              <button
                type="button"
                onClick={styleChart.onOpenSchedule}
                title="Open this time schedule"
                className="block w-full truncate px-2 py-1.5 text-left text-primary hover:underline"
              >
                {styleChart.timeSchedule}
              </button>
            ) : (
              <ReadOnly>
                <span title="Pick a Time Schedule on the style's Properties page">—</span>
              </ReadOnly>
            )
          ) : (
            field("timescheduleTheme")
          )}
        </Row>
        <Row label="Style Name">{field("styleName")}</Row>
        <Row label="Branch" emphasis>
          {field("branch")}
        </Row>
        <Row label="Product Suppliers">{field("productSuppliers")}</Row>
        <Row label="Size Chart Template">
          <ReadOnly>{template.name}</ReadOnly>
        </Row>
      </dl>

      <dl>
        <Row label="Size Chart" emphasis>
          {styleChart ? <ReadOnly>{info.patternCode}</ReadOnly> : field("patternCode", "e.g. 212632-01")}
        </Row>
        <Row label="Description">{field("description")}</Row>
        <Row label="Size Range">
          {range ? (
            <Link
              href={sizeRangeRoute(range.id)}
              className="block truncate px-2 py-1.5 text-primary hover:underline"
            >
              {range.name}
            </Link>
          ) : (
            <ReadOnly>
              <span className="text-rose-500">Missing</span>
            </ReadOnly>
          )}
        </Row>
        <Row label="Selected Sizes">
          {rangeSizes(range).length ? (
            <span className="flex flex-wrap gap-1 px-2 py-1.5">
              {rangeSizes(range).map((size) => (
                <span
                  key={size}
                  className="rounded border border-light-dark bg-white px-1.5 py-0.5 text-xs font-medium text-secondary"
                >
                  {size}
                </span>
              ))}
            </span>
          ) : (
            <ReadOnly>—</ReadOnly>
          )}
        </Row>
        <Row label="Base Size">
          <ReadOnly>
            <b>{range?.defaultSize}</b>
          </ReadOnly>
        </Row>
        <Row label="Grade Rule Template">{field("gradeRuleTemplate")}</Row>
        <Row label="Pattern Option">{field("patternOption")}</Row>
      </dl>

      <dl>
        <Row label="Status" emphasis>
          {styleChart ? (
            <ReadOnly><b>{styleChart.status}</b></ReadOnly>
          ) : (
          <Select
            value={template.status}
            onValueChange={(v) => onPatch({ status: v as TemplateStatus })}
          >
            <SelectTrigger
              aria-label="Status"
              className="h-8 w-full border-transparent bg-transparent px-2 shadow-none hover:border-light-dark"
            >
              <SelectValue>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-medium",
                    STATUS_BADGE[template.status]
                  )}
                >
                  {template.status}
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-white">
              {TEMPLATE_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          )}
        </Row>
        <Row label="Designer">{field("designer")}</Row>
        <Row label={styleChart ? "Developer" : "Technician"}>{field("technician")}</Row>
        <Row label="Merchandiser">{field("merchandiser")}</Row>
        <Row label="Pattern Maker">{field("patternMaker")}</Row>
        <Row label="Pattern Comment">{field("patternComment")}</Row>
        <Row label="Revision Comment">{field("revisionComment")}</Row>
      </dl>

      <div className="flex flex-col gap-1.5 lg:col-span-2 2xl:col-span-1">
        <label
          htmlFor="template-comments"
          className="text-sm font-semibold text-secondary"
        >
          Comments
        </label>
        <Textarea
          id="template-comments"
          value={comments}
          maxLength={1000}
          readOnly={styleChart?.locked}
          onChange={(e) => setComments(e.target.value)}
          onBlur={() =>
            comments !== info.comments && onInfoChange("comments", comments)
          }
          placeholder="Notes for pattern maker / technician..."
          className="min-h-40 flex-1 resize-none bg-light/50 text-sm"
        />
      </div>
    </div>
  );
}
