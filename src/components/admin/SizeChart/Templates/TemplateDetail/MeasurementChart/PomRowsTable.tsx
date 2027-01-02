"use client";

import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import CellCommentTrigger from "@/src/components/shared/CellComment/CellCommentTrigger";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { cn } from "@/src/lib/utils";
import { ICellComment } from "@/src/types/common/cellComment";
import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { IMeasurementRow, IPom } from "@/src/types/sizeChart";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Copy,
  FileStack,
  GripVertical,
  LayoutTemplate,
  Minus,
  Plus,
  Shapes,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { DragEvent, MouseEvent, ReactNode, useState } from "react";
import { ColumnFilterSelect } from "@/src/components/admin/shared/ColumnFilterSelect";
import InlineTextCell from "../../../shared/InlineTextCell";
import {
  applyCellChange,
  gradeRow,
  newId,
  POMS_ROUTE,
  rangeColumns,
  rangeGrading,
} from "../../../utils/sizeChartUtils";
import { PomRowsTableProps } from "../types";
import PomSearchCell from "./PomSearchCell";

type FilterKey = "pomCode" | "description" | "specialDescription" | "comment";
const FILTER_KEYS: FilterKey[] = ["pomCode", "description", "specialDescription", "comment"];

const DRAG_HINT =
  "Click and drag to move to new location (use CTRL/SHIFT to move multiple)";

const iconBtn =
  "inline-flex size-7 items-center justify-center rounded-md text-secondary-gary transition-colors hover:bg-light hover:text-secondary disabled:opacity-30 disabled:hover:bg-transparent";

export const blankRow = (
  kind: IMeasurementRow["kind"] = "pom"
): IMeasurementRow => ({
  id: newId("mr"),
  kind,
  pomCode: "",
  description: kind === "divider" ? "New section" : "",
  specialDescription: "",
  comment: "",
  aiConnect: false,
  values: {},
});

/**
 * POM rows of the measurement chart. Size columns come from the template's
 * size range; the base size column is shaded and drives auto grading.
 */
export default function PomRowsTable({
  template,
  range,
  onRowsChange,
  onAddFromPom,
  onAddFromChart,
  styleChart,
  poms = styleChart?.poms ?? [],
}: PomRowsTableProps) {
  const sizes = rangeColumns(range);
  // Range with Length picks → per-row nominated length, right of AI-Connect.
  const lengths = range?.selection.Length ?? [];
  const hasLength = lengths.length > 0;
  const rows = template.rows;
  const base = range?.defaultSize ?? "";
  const grading = !!range?.grading;
  const pomCount = rows.filter((r) => r.kind === "pom").length;
  const locked = !!styleChart?.locked;
  // POM whose picture is open over the chart.
  const [viewing, setViewing] = useState<IPom>();
  const openImage = (e: MouseEvent, row: IMeasurementRow) => {
    // Ctrl/Cmd/Shift-click keeps the link: the POM on the POMs page.
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    const pom = poms.find((p) => p.id === row.pomId);
    if (!pom) return;
    e.preventDefault();
    setViewing(pom);
  };
  const [filters, setFilters] = useState<Partial<Record<FilterKey, string[]>>>({});
  const filtering = Object.values(filters).some((v) => v.length);
  // Dividers have no values of their own, so a filter hides them.
  const visible = filtering
    ? rows.filter(
        (r) =>
          r.kind === "pom" &&
          FILTER_KEYS.every((k) => !filters[k]?.length || filters[k].includes(r[k]))
      )
    : rows;
  const filterCell = (key: FilterKey) => (
    <td key={key} className="border border-light-dark px-3 py-1.5">
      <ColumnFilterSelect
        value={filters[key] ?? []}
        options={[...new Set(rows.map((r) => (r.kind === "pom" ? r[key] : "")).filter(Boolean))].sort()}
        onChange={(v) => setFilters((f) => ({ ...f, [key]: v }))}
      />
    </td>
  );
  const totalCols = 6 + (hasLength ? 1 : 0) + sizes.length;

  const patch = (
    id: string,
    fn: (r: IMeasurementRow) => Partial<IMeasurementRow>
  ) => onRowsChange(rows.map((r) => (r.id === id ? { ...r, ...fn(r) } : r)));

  const move = (index: number, dir: -1 | 1) => {
    const next = [...rows];
    const [item] = next.splice(index, 1);
    next.splice(index + dir, 0, item);
    onRowsChange(next);
  };

  const duplicate = (index: number) => {
    const copy = { ...structuredClone(rows[index]), id: newId("mr") };
    onRowsChange([...rows.slice(0, index + 1), copy, ...rows.slice(index + 1)]);
  };

  // ── Drag & drop re-ordering (⋮ handle; Ctrl/Shift-click selects several) ──
  const [selected, setSelected] = useState<string[]>([]);
  const [dragIds, setDragIds] = useState<string[]>([]);
  const [dropAt, setDropAt] = useState<{ id: string; after: boolean }>();

  const toggleSelect = (e: MouseEvent, id: string) => {
    if (e.shiftKey && selected.length) {
      // Range from the last picked row to this one.
      const last = rows.findIndex(
        (r) => r.id === selected[selected.length - 1]
      );
      const here = rows.findIndex((r) => r.id === id);
      const [a, b] = last < here ? [last, here] : [here, last];
      setSelected([
        ...new Set([...selected, ...rows.slice(a, b + 1).map((r) => r.id)]),
      ]);
    } else if (e.ctrlKey || e.metaKey) {
      setSelected((s) =>
        s.includes(id) ? s.filter((x) => x !== id) : [...s, id]
      );
    } else {
      setSelected([]);
    }
  };

  const startDrag = (e: DragEvent, id: string) => {
    const ids = selected.includes(id)
      ? rows.filter((r) => selected.includes(r.id)).map((r) => r.id)
      : [id];
    setDragIds(ids);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", ids.join(","));
  };

  const overRow = (e: DragEvent, id: string) => {
    if (!dragIds.length) return;
    e.preventDefault();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setDropAt({ id, after: e.clientY > rect.top + rect.height / 2 });
  };

  const drop = () => {
    if (dropAt && dragIds.length && !dragIds.includes(dropAt.id)) {
      const moving = rows.filter((r) => dragIds.includes(r.id));
      const rest = rows.filter((r) => !dragIds.includes(r.id));
      const at =
        rest.findIndex((r) => r.id === dropAt.id) + (dropAt.after ? 1 : 0);
      onRowsChange([...rest.slice(0, at), ...moving, ...rest.slice(at)]);
    }
    setDragIds([]);
    setDropAt(undefined);
  };

  const grip = (row: IMeasurementRow) => locked ? null : (
    <span
      draggable
      title={DRAG_HINT}
      aria-label="Drag to move row"
      onDragStart={(e) => startDrag(e, row.id)}
      onDragEnd={() => {
        setDragIds([]);
        setDropAt(undefined);
      }}
      onClick={(e) => toggleSelect(e, row.id)}
      className={cn(
        "absolute left-0 top-0 flex h-full w-4 cursor-grab items-center justify-center bg-secondary/10 text-secondary-gary transition-opacity active:cursor-grabbing",
        selected.includes(row.id)
          ? "bg-primary/20 text-primary opacity-100"
          : "opacity-0 group-hover/row:opacity-100"
      )}
    >
      <GripVertical className="size-3.5" />
    </span>
  );

  const rowDnd = (row: IMeasurementRow) => ({
    onDragOver: (e: DragEvent) => overRow(e, row.id),
    onDrop: drop,
    className: cn(
      "group/row",
      dragIds.includes(row.id) && "opacity-40",
      selected.includes(row.id) && "bg-primary/5",
      dropAt?.id === row.id &&
        (dropAt.after
          ? "shadow-[inset_0_-2px_0_var(--primary)]"
          : "shadow-[inset_0_2px_0_var(--primary)]")
    ),
  });

  // ── Cell comments (dot in the bottom-right corner → Edit Comment) ──
  const [commenting, setCommenting] = useState<{
    rowId: string;
    key: string;
    label: string;
  }>();

  const saveComment = (comment: ICellComment) => {
    if (!commenting) return;
    patch(commenting.rowId, (r) => {
      const next = { ...r.cellComments };
      if (commentText(comment.html) || comment.color)
        next[commenting.key] = comment;
      else delete next[commenting.key];
      return { cellComments: next };
    });
    setCommenting(undefined);
  };

  /** A data cell that can carry a comment (colour + red corner marker). */
  const commentCell = (
    row: IMeasurementRow,
    key: string,
    label: string,
    className: string,
    children: ReactNode
  ) => {
    const comment = row.cellComments?.[key];
    return (
      <td
        key={key}
        style={comment?.color ? { backgroundColor: comment.color } : undefined}
        className={cn(
          "group/cell relative border border-light-dark",
          className
        )}
      >
        {children}
        <CellCommentTrigger
          comment={comment}
          readOnly={locked}
          onEdit={() => setCommenting({ rowId: row.id, key, label })}
          onReset={() =>
            patch(row.id, (r) => {
              const next = { ...r.cellComments };
              delete next[key];
              return { cellComments: next };
            })
          }
        />
      </td>
    );
  };

  const remove = (id: string) => onRowsChange(rows.filter((r) => r.id !== id));
  const add = (kind: IMeasurementRow["kind"]) =>
    onRowsChange([...rows, blankRow(kind)]);

  const rowActions = (row: IMeasurementRow, i: number) => (
    <div className="flex items-center justify-end gap-0.5">
      <button
        type="button"
        title="Move up"
        disabled={locked || i === 0}
        onClick={() => move(i, -1)}
        className={iconBtn}
      >
        <ArrowUp className="size-3.5" />
      </button>
      <button
        type="button"
        title="Move down"
        disabled={locked || i === rows.length - 1}
        onClick={() => move(i, 1)}
        className={iconBtn}
      >
        <ArrowDown className="size-3.5" />
      </button>
      <button
        type="button"
        title="Duplicate"
        disabled={locked}
        onClick={() => duplicate(i)}
        className={iconBtn}
      >
        <Copy className="size-3.5" />
      </button>
      <button
        type="button"
        title="Delete"
        disabled={locked}
        onClick={() => remove(row.id)}
        className={cn(iconBtn, "hover:text-rose-500")}
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );

  /** Split button: + adds a blank row, the arrow opens the menu. */
  const addButton = (label: string) => (
        <div className="flex">
          <Button
            type="button"
            onClick={() => add("pom")}
            className="h-9 gap-1.5 rounded-r-none bg-primary px-3 text-white hover:bg-primary/90"
          >
            <Plus className="size-4" /> {label}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                aria-label="More ways to add"
                className="h-9 rounded-l-none border-l border-white/30 bg-primary px-2 text-white hover:bg-primary/90"
              >
                <ChevronDown className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64 bg-white">
              <DropdownMenuItem onSelect={onAddFromPom} className="gap-2">
                <Shapes className="size-4" /> New from POM
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => onAddFromChart("chart")}
                className="gap-2"
              >
                <FileStack className="size-4" /> New from Size Chart
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => onAddFromChart("template")}
                className="gap-2"
              >
                <LayoutTemplate className="size-4" /> New from Size Chart
                Template
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => add("divider")}
                className="gap-2"
              >
                <Minus className="size-4" /> New Divider
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
  );

  return (
    <section className="overflow-hidden rounded-lg border border-light-dark bg-white">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-light-dark px-5 py-3">
        <div>
          <h2 className="text-base font-semibold text-secondary">POMs</h2>
          <p className="text-xs text-secondary-gary">
            {grading && base
              ? styleChart
                ? `Type the base size ${base} first: the other sizes are graded from it. Then type one more size to set your own step.`
                : `Auto grading from base size ${base} — edit the shaded column to re-grade a row.`
              : "Enter each measurement by hand."}
          </p>
        </div>
        {!sizes.length && (
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
            Size range has no sizes yet
          </span>
        )}
        {styleChart && !locked && addButton("New POM")}
      </header>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-[#E3E8F2] text-xs font-semibold text-secondary">
              <th className="min-w-24 border border-light-dark px-3 py-2 text-left">
                POM
              </th>
              <th className="min-w-80 border border-light-dark px-3 py-2 text-left">
                Description
              </th>
              <th className="min-w-56 border border-light-dark px-3 py-2 text-left">
                Special Description
              </th>
              <th className="min-w-52 border border-light-dark px-3 py-2 text-left">
                Comment
              </th>
              <th className="w-20 border border-light-dark px-2 py-2 text-center">
                AI-Connect
              </th>
              {hasLength && (
                <th className="w-20 border border-light-dark px-2 py-2 text-center text-secondary">
                  Length
                </th>
              )}
              {sizes.map((s) => (
                <th
                  key={s}
                  className={cn(
                    "w-12 min-w-12 border border-light-dark px-0.5 py-2 text-center",
                    s === base && "bg-secondary/80 text-white"
                  )}
                >
                  {s}
                </th>
              ))}
              <th className="w-36 border border-light-dark px-3 py-2 text-right">
                Actions
              </th>
            </tr>
            {styleChart && (
              <tr className="bg-[#F5F1EC] text-xs">
                {FILTER_KEYS.map(filterCell)}
                <td colSpan={totalCols - FILTER_KEYS.length} className="border border-light-dark" />
              </tr>
            )}
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td
                  colSpan={totalCols}
                  className="p-10 text-center text-sm text-secondary-gary"
                >
                  {filtering ? (
                    "No POMs match the filters."
                  ) : (
                    <>
                      No POMs yet — use <b>+</b> below or “New from POM”.
                    </>
                  )}
                </td>
              </tr>
            )}
            {visible.map((row) => {
              const i = rows.indexOf(row);
              return row.kind === "divider" ? (
                <tr key={row.id} {...rowDnd(row)}>
                  <td
                    colSpan={totalCols - 1}
                    className="relative border border-light-dark bg-light/70 py-1 pl-5 pr-2"
                  >
                    {grip(row)}
                    <InlineTextCell
                      disabled={locked}
                      value={row.description}
                      placeholder="Section name, e.g. Pocket"
                      ariaLabel="Divider label"
                      className="text-base font-semibold"
                      onCommit={(v) =>
                        patch(row.id, () => ({ description: v }))
                      }
                    />
                  </td>
                  <td className="border border-light-dark px-2 py-1">
                    {rowActions(row, i)}
                  </td>
                </tr>
              ) : (
                <tr key={row.id} {...rowDnd(row)}>
                  {commentCell(
                    row,
                    "pomCode",
                    "POM",
                    "py-1 pl-5 pr-1",
                    <>
                      {grip(row)}
                      {row.pomId ? (
                        <Link
                          href={`${POMS_ROUTE}?pom=${row.pomId}`}
                          title="Show this POM's image (Ctrl/Cmd-click opens the POM in a new tab)"
                          onClick={(e) => openImage(e, row)}
                          className="block px-2 font-mono text-sm font-semibold text-primary underline-offset-2 hover:underline"
                        >
                          {row.pomCode}
                        </Link>
                      ) : poms.length && !locked ? (
                        <PomSearchCell
                          value={row.pomCode}
                          poms={poms}
                          onPick={(p) =>
                            patch(row.id, () => ({
                              pomId: p.id,
                              pomCode: p.code,
                              description: p.description,
                            }))
                          }
                          onCustom={(pomCode) => patch(row.id, () => ({ pomCode }))}
                        />
                      ) : (
                        <InlineTextCell
                      disabled={locked}
                          value={row.pomCode}
                          placeholder="No."
                          ariaLabel="POM number"
                          maxLength={20}
                          className="font-mono"
                          onCommit={(v) =>
                            patch(row.id, () => ({ pomCode: v }))
                          }
                        />
                      )}
                    </>
                  )}
                  {commentCell(
                    row,
                    "description",
                    "Description",
                    "p-1",
                    <InlineTextCell
                      disabled={locked}
                      multiline
                      value={row.description}
                      ariaLabel="Description"
                      maxLength={300}
                      onCommit={(v) =>
                        patch(row.id, () => ({ description: v }))
                      }
                    />
                  )}
                  {commentCell(
                    row,
                    "specialDescription",
                    "Special Description",
                    "p-1",
                    <InlineTextCell
                      disabled={locked}
                      multiline
                      value={row.specialDescription}
                      ariaLabel="Special description"
                      maxLength={500}
                      onCommit={(v) =>
                        patch(row.id, () => ({ specialDescription: v }))
                      }
                    />
                  )}
                  {commentCell(
                    row,
                    "comment",
                    "Comment",
                    "p-1",
                    <InlineTextCell
                      disabled={locked}
                      multiline
                      value={row.comment}
                      ariaLabel="Comment"
                      maxLength={500}
                      onCommit={(v) => patch(row.id, () => ({ comment: v }))}
                    />
                  )}
                  <td className="border border-light-dark text-center">
                    <Checkbox
                      checked={row.aiConnect}
                      disabled={locked}
                      aria-label="AI connect"
                      onCheckedChange={(v) =>
                        patch(row.id, () => ({ aiConnect: v === true }))
                      }
                    />
                  </td>
                  {hasLength && (
                    <td className="border border-light-dark p-1 text-center">
                      <select
                        value={row.length ?? ""}
                        disabled={locked}
                        aria-label={`${row.pomCode || "Row"} length`}
                        onChange={(e) =>
                          patch(row.id, () => ({
                            length: e.target.value || undefined,
                          }))
                        }
                        className={cn(
                          "h-8 w-full cursor-pointer rounded-md border border-transparent bg-transparent px-1 text-center text-sm font-semibold outline-none hover:border-light-dark focus:border-primary focus:ring-2 focus:ring-primary/15",
                          row.length
                            ? "text-secondary"
                            : "text-secondary-gary/60"
                        )}
                      >
                        <option value="">—</option>
                        {lengths.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                        {/* Keep a length the range no longer offers visible. */}
                        {row.length && !lengths.includes(row.length) && (
                          <option value={row.length}>{row.length}</option>
                        )}
                      </select>
                    </td>
                  )}
                  {sizes.map((s) =>
                    commentCell(
                      row,
                      `size:${s}`,
                      `Size ${s}`,
                      cn(
                        "p-0.5",
                        s === base ? "bg-secondary/10" : "bg-amber-50/60"
                      ),
                      <InlineTextCell
                      disabled={locked}
                        numeric
                        align="center"
                        className="px-0.5"
                        placeholder=""
                        maxLength={10}
                        ariaLabel={`${row.pomCode || "Row"} ${s}`}
                        value={row.values[s] ?? ""}
                        onCommit={(v) =>
                          patch(row.id, (r) =>
                            styleChart && grading
                              ? gradeRow(r, sizes, s, v, {
                                  base,
                                  steps: rangeGrading(range, r.length),
                                })
                              : {
                                  values: applyCellChange(r.values, sizes, s, v, {
                                    grading,
                                    defaultSize: base,
                                  }),
                                }
                          )
                        }
                      />
                    )
                  )}
                  <td className="border border-light-dark px-2 py-1">
                    {rowActions(row, i)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {commenting && (
        <CommentModal
          key={`${commenting.rowId}-${commenting.key}`}
          context={`${commenting.label} · ${rows.find((r) => r.id === commenting.rowId)?.pomCode || "Row"}`}
          initial={
            rows.find((r) => r.id === commenting.rowId)?.cellComments?.[
              commenting.key
            ]
          }
          onSave={saveComment}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <ImagePreviewModal
        open={!!viewing}
        size="large"
        title={viewing ? `POM ${viewing.code}${viewing.description ? ` · ${viewing.description}` : ""}` : ""}
        alt={`POM ${viewing?.code ?? ""}`}
        images={viewing?.image ? [{ id: viewing.id, url: viewing.image }] : []}
        onClose={() => setViewing(undefined)}
      />

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-light-dark px-5 py-3">
        {locked ? <span /> : addButton("Add row")}

        <p className="text-xs text-secondary-gary">
          {pomCount} POM{pomCount === 1 ? "" : "s"} · Units:{" "}
          <b>{template.unit}</b> · Grade Rule Display:{" "}
          <b>{grading ? "Absolute (auto)" : "Manual"}</b>
          {selected.length > 1 && (
            <>
              {" "}
              · <b>{selected.length}</b> rows selected — drag one to move all
            </>
          )}
        </p>
      </footer>
    </section>
  );
}
