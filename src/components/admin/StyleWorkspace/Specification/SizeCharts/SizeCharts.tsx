"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { useUrlParam } from "@/src/hooks/useUrlParam";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { IStyleSizeChart } from "@/src/types/styleWorkspace";
import { nowIso, patchById } from "@/src/utils/createLocalStore";
import { ChevronDown, Plus } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useStyleSizeSetup } from "../../hooks/useStyleSizeSetup";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import PdfButtons from "../../shared/PdfButtons";
import SectionCard from "../../shared/SectionCard";
import { buildGridPdf } from "../../utils/gridPdf";
import { moveIds, withComment } from "../Bom/utils/bomUtils";
import { useStyleChartOptions } from "./hooks/useStyleChartOptions";
import NewFromChartModal from "./NewFromChartModal";
import NewFromTemplateModal from "./NewFromTemplateModal";
import NewSizeChartModal from "./NewSizeChartModal";
import SizeChartDetail from "./SizeChartDetail/SizeChartDetail";
import { GetSizeChartColumns } from "./TableColumns/SizeChartColumns";
import { fromTemplate, newSizeChart, nextNumber, statePatch } from "./utils/styleSizeChart";

const STATE_MESSAGE = { APPROVED: "approved", FREEZED: "freezed", DRAFT: "re-opened as draft" } as const;

/** Specification → Size Chart: the style's measurement charts. */
export default function SizeChartsPage({ articleId }: { articleId: string }) {
  const { sizeCharts, promoteStatus } = useWorkspace(articleId);
  const { ranges, templates } = useSizeChartStore();
  const setup = useStyleSizeSetup(articleId);
  const options = useStyleChartOptions();
  const { firstName, lastName } = useAppSelector((s) => s.auth.userInformation);
  const user = [firstName, lastName].filter(Boolean).join(" ") || "Super Admin";

  const [openId, setOpenId] = useUrlParam("chart");
  const [creating, setCreating] = useState<"blank" | "chart" | "template">();
  const [deleting, setDeleting] = useState<IStyleSizeChart>();
  const [commenting, setCommenting] = useState<{ id: string; key: string; header: string }>();

  // Rows left by the table filters — that's what PDF / Print export.
  const visibleRef = useRef<IStyleSizeChart[]>([]);
  const trackVisible = useCallback((rows: IStyleSizeChart[]) => {
    visibleRef.current = rows;
  }, []);

  const patch = (id: string, p: Partial<IStyleSizeChart>) =>
    updateWorkspace(articleId, (ws) => ({
      sizeCharts: patchById(ws.sizeCharts, id, { ...p, modifiedAt: nowIso(), modifiedBy: user }),
    }));

  const setState = (chart: IStyleSizeChart, state: IStyleSizeChart["state"]) => {
    patch(chart.id, statePatch(chart, state));
    toast.success(`${chart.number} ${STATE_MESSAGE[state]}`);
  };

  const create = (sources: Parameters<typeof newSizeChart>[4][]) => {
    // Numbered one after another.
    const created = sources.reduce<IStyleSizeChart[]>(
      (list, from) => [...list, newSizeChart(articleId, [...sizeCharts, ...list], setup, user, from)],
      []
    );
    updateWorkspace(articleId, (ws) => ({ sizeCharts: [...ws.sizeCharts, ...created] }));
    toast.success(`${created.map((c) => c.number).join(", ")} created — click the number to open it`);
    setCreating(undefined);
  };

  const allColumns = GetSizeChartColumns({
    ranges,
    promoteStatus,
    onOpen: (c) => setOpenId(c.id),
    onInspection: (c, inspectionRelevant) => patch(c.id, { inspectionRelevant }),
    onApprove: (c) => setState(c, "APPROVED"),
    onCopy: (c) => create([c]),
    onDelete: setDeleting,
  });
  // "Actions" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("size-charts", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));
  const commented = sizeCharts.find((c) => c.id === commenting?.id);

  const setComment = (chart: IStyleSizeChart, key: string, comment: Parameters<typeof withComment>[2]) =>
    updateWorkspace(articleId, (ws) => ({
      sizeCharts: patchById(ws.sizeCharts, chart.id, { cellComments: withComment(chart.cellComments, key, comment) }),
    }));

  const open = sizeCharts.find((c) => c.id === openId);
  if (open)
    return (
      <SizeChartDetail
        key={open.id}
        articleId={articleId}
        chart={open}
        promoteStatus={promoteStatus}
        onChange={(p) => patch(open.id, p)}
        onState={(state) => setState(open, state)}
        onBack={() => setOpenId(undefined)}
      />
    );

  return (
    <SectionCard
      title="Size Charts"
      actions={
        <>
          <PdfButtons
            disabled={!sizeCharts.length}
            build={() => buildGridPdf(visibleRef.current, columns, "Size Charts", articleId)}
            fileName={`Size Charts - ${articleId}.pdf`}
          />
          <RearrangeMenu
            order={layout.order}
            labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
            onChange={layout.setOrder}
            onReset={layout.reset}
          />
          <div className="flex">
            <button
              type="button"
              onClick={() => setCreating("blank")}
              className="inline-flex h-11 items-center gap-1 rounded-l-md bg-primary px-3 text-sm font-semibold text-white hover:bg-primary/90"
            >
              <Plus className="size-4" /> New Size Chart
            </button>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="More size chart options"
                  className="inline-flex h-11 items-center rounded-r-md border-l border-white/30 bg-primary px-1.5 text-white hover:bg-primary/90"
                >
                  <ChevronDown className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white">
                <DropdownMenuItem onSelect={() => setCreating("chart")}>New from Size Chart</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setCreating("template")}>New from Size Chart Template</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </>
      }
    >
      <CommentGrid
        columns={columns}
        rows={sizeCharts}
        emptyMessage="No size charts yet"
        showCount
        onVisibleChange={trackVisible}
        onMove={(ids, targetId, after) =>
          updateWorkspace(articleId, (ws) => ({ sizeCharts: moveIds(ws.sizeCharts, ids, targetId, after) }))
        }
        onColumnMove={layout.move}
        onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
        onResetComment={(row, column) => setComment(row, column.key, null)}
      />

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.number}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(commented, commenting.key, commentText(c.html) || c.color ? c : null);
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <NewSizeChartModal
        isOpen={creating === "blank"}
        articleId={articleId}
        nextNumber={nextNumber(articleId, sizeCharts)}
        onSave={() => create([undefined])}
        onClose={() => setCreating(undefined)}
      />
      {creating === "chart" && (
        <NewFromChartModal
          options={options.filter((o) => o.style !== articleId)}
          ranges={ranges}
          range={setup.range}
          onSave={create}
          onClose={() => setCreating(undefined)}
        />
      )}
      {creating === "template" && (
        <NewFromTemplateModal
          templates={templates}
          ranges={ranges}
          selected={setup.template}
          onSave={(t) => create([fromTemplate(t)])}
          onClose={() => setCreating(undefined)}
        />
      )}

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting)
            updateWorkspace(articleId, (ws) => ({ sizeCharts: ws.sizeCharts.filter((c) => c.id !== deleting.id) }));
          setDeleting(undefined);
        }}
        title={`Delete ${deleting?.number ?? "size chart"}?`}
        description="The size chart with its POMs, pictures and comments will be removed."
      />
    </SectionCard>
  );
}
