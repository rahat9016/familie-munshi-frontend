"use client";

import { usePlaybookStore } from "@/src/components/admin/DevelopmentPlaybook/hooks/usePlaybookStore";
import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { comparePomCode } from "@/src/components/admin/SizeChart/Poms/utils/pomFormData";
import Thumb from "@/src/components/admin/SizeChart/shared/Thumb";
import { ImageSlot } from "@/src/components/admin/SizeChart/Templates/TemplateDetail/MeasurementChart/ChartImages";
import PomRowsTable, {
  blankRow,
} from "@/src/components/admin/SizeChart/Templates/TemplateDetail/MeasurementChart/PomRowsTable";
import { ChartSource } from "@/src/components/admin/SizeChart/Templates/TemplateDetail/types";
import TemplateInfoPanel from "@/src/components/admin/SizeChart/Templates/TemplateDetail/MeasurementChart/TemplateInfoPanel";
import { buildSizeChartPdf } from "@/src/components/admin/SizeChart/Templates/TemplateDetail/utils/sizeChartPdf";
import { Button } from "@/src/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { SIZE_CHART_IMAGE_SLOTS } from "@/src/types/styleWorkspace";
import { ArrowLeft, Check, ChevronDown, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { useStyleProperties } from "../../../hooks/useStyleProperties";
import { useStyleSizeSetup } from "../../../hooks/useStyleSizeSetup";
import { getWorkspace } from "../../../hooks/useWorkspaceStore";
import PdfButtons from "../../../shared/PdfButtons";
import PickerModal from "../../../shared/PickerModal";
import StyleScheduleView from "../../../shared/StyleScheduleView";
import { StateBanner } from "../../../shared/StatusPill";
import { dateTime } from "../../../utils/workspaceUtils";
import { STATE_BANNER } from "../../Bom/utils/bomUtils";
import { useStyleChartOptions } from "../hooks/useStyleChartOptions";
import { SizeChartDetailProps } from "../types";
import { asTemplate, copyRows } from "../utils/styleSizeChart";
import AddFromStyleChart from "./AddFromStyleChart";
import AddFromStyleTemplate from "./AddFromStyleTemplate";

/** One size chart of a style: pictures, details and the graded POM table. */
export default function SizeChartDetail({
  articleId,
  chart,
  promoteStatus,
  onChange: save,
  onState,
  onBack,
}: SizeChartDetailProps) {
  const { ranges, poms } = useSizeChartStore();
  const options = useStyleChartOptions().filter((o) => o.key !== `${articleId}:${chart.id}`);
  const { schedules } = usePlaybookStore();
  const { p } = useStyleProperties(articleId);
  const setup = useStyleSizeSetup(articleId);
  const schedule = schedules.find((s) => s.name === p.timeSchedule);
  const [picker, setPicker] = useState<"pom" | ChartSource>();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const range = ranges.find((r) => r.id === chart.sizeRangeId);
  // Approved or Freezed: read-only until Re-Open. Every write goes through
  // here, so nothing (info, pictures, POM values) can slip through.
  const locked = chart.state !== "DRAFT";
  const onChange = (patch: Parameters<typeof save>[0]) => {
    if (locked) return toast.error(`${chart.number} is ${STATE_BANNER[chart.state].toLowerCase()} — Re-Open it from Actions first`);
    save(patch);
  };
  const template = asTemplate(chart);

  const build = () => {
    // Inline edits save on blur: include the value that is still being typed.
    (document.activeElement as HTMLElement | null)?.blur();
    const saved = getWorkspace(articleId).sizeCharts.find((c) => c.id === chart.id) ?? chart;
    return buildSizeChartPdf(asTemplate(saved), range, {
      state: STATE_BANNER[saved.state],
      status: promoteStatus,
      images: saved.images,
    });
  };

  const setImage = (index: number, src?: string) =>
    onChange({
      images: Array.from({ length: SIZE_CHART_IMAGE_SLOTS }, (_, i) => (i === index ? (src ?? "") : (chart.images[i] ?? ""))),
    });

  if (scheduleOpen && schedule)
    return (
      <StyleScheduleView
        articleId={articleId}
        backLabel={`size chart ${chart.number}`}
        schedule={schedule}
        overrides={p.scheduleDates ?? {}}
        onBack={() => setScheduleOpen(false)}
      />
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to size charts"
          className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
        </button>
        <span className="border-b-2 border-sky-600 px-2 py-2 text-sm font-semibold text-sky-700">TDS</span>
        <div className="mx-auto">
          <StateBanner value={STATE_BANNER[chart.state]} />
        </div>
        <PdfButtons build={build} fileName={`Size Chart - ${chart.number}.pdf`} />
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" className="h-11 gap-1">
              Actions <ChevronDown className="size-4 text-primary" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-white">
            <DropdownMenuItem disabled={chart.state === "FREEZED"} onSelect={() => onState("FREEZED")}>
              Freeze
            </DropdownMenuItem>
            <DropdownMenuItem disabled={chart.state === "APPROVED"} onSelect={() => onState("APPROVED")}>
              Approve
            </DropdownMenuItem>
            <DropdownMenuItem disabled={chart.state === "DRAFT"} onSelect={() => onState("DRAFT")}>
              Re-Open
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-2 items-center gap-2 rounded-md bg-[#E3E8F2] px-4 py-2 text-sm font-semibold text-secondary md:grid-cols-4">
        <span>FAMILIE MUNSHI</span>
        <span className="md:text-center">{articleId}</span>
        <span className="md:text-center">{chart.number}</span>
        <span className="text-right">
          {STATE_BANNER[chart.state]}-{chart.phase} {dateTime(chart.modifiedAt)}
        </span>
      </div>

      {locked && (
        <p className="flex items-center gap-2 rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <Lock className="size-3.5" /> This size chart is {STATE_BANNER[chart.state].toLowerCase()}. Re-Open it from
          Actions to make changes.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 rounded-lg border border-light-dark bg-white p-4 sm:grid-cols-4 xl:grid-cols-7">
        {Array.from({ length: SIZE_CHART_IMAGE_SLOTS }, (_, i) => (
          <ImageSlot
            key={i}
            label={i ? "Additional Image" : "Image"}
            src={chart.images[i] || undefined}
            readOnly={locked}
            heightClass="h-28"
            onChange={(src) => setImage(i, src)}
          />
        ))}
      </div>

      <TemplateInfoPanel
        template={template}
        range={range}
        styleChart={{
          status: promoteStatus,
          locked,
          timeSchedule: schedule ? p.timeSchedule : "",
          onOpenSchedule: () => setScheduleOpen(true),
        }}
        onPatch={() => undefined}
        onInfoChange={(field, value) => onChange({ info: { ...chart.info, [field]: value } })}
      />

      <PomRowsTable
        template={template}
        range={range}
        styleChart={{ poms, locked }}
        onRowsChange={(rows) => onChange({ rows })}
        onAddFromPom={() => setPicker("pom")}
        onAddFromChart={setPicker}
      />

      {picker === "pom" && (
        <PickerModal
          open
          title="New from POM"
          rows={poms.filter((p) => p.active).sort(comparePomCode)}
          rowKey={(p) => p.id}
          searchText={(p) => `${p.code} ${p.description}`}
          columns={[
            { header: "POM", render: (p) => <b>{p.code}</b> },
            { header: "Description", render: (p) => p.description },
            { header: "Image", render: (p) => <Thumb src={p.image} alt={`POM ${p.code}`} className="size-10" /> },
            {
              header: "In chart",
              render: (p) =>
                chart.rows.some((r) => r.pomId === p.id) && <Check aria-label="Already in this chart" className="size-4 text-emerald-600" />,
            },
          ]}
          onSave={(picked) => {
            onChange({
              rows: [
                ...chart.rows,
                ...picked.map((p) => ({ ...blankRow(), pomId: p.id, pomCode: p.code, description: p.description })),
              ],
            });
            toast.success(`${picked.length} POM(s) added`);
            setPicker(undefined);
          }}
          onClose={() => setPicker(undefined)}
        />
      )}

      {picker === "chart" && (
        <AddFromStyleChart
          options={options}
          range={range}
          ranges={ranges}
          onAdd={(source, rows) => {
            onChange({ rows: [...chart.rows, ...copyRows(rows)] });
            toast.success(`${rows.length} row(s) added from ${source.number}`);
            setPicker(undefined);
          }}
          onClose={() => setPicker(undefined)}
        />
      )}

      {picker === "template" && (
        <AddFromStyleTemplate
          template={setup.template}
          templateName={setup.templateName}
          range={range}
          chartRows={chart.rows}
          onAdd={(rows) => {
            onChange({ rows: [...chart.rows, ...copyRows(rows)] });
            toast.success(`${rows.length} row(s) added from ${setup.templateName}`);
            setPicker(undefined);
          }}
          onClose={() => setPicker(undefined)}
        />
      )}
    </div>
  );
}
