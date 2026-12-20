"use client";

import { ColumnFilterSelect } from "@/src/components/admin/shared/ColumnFilterSelect";
import {
  ScrollEdgeButton,
  useHorizontalScroll,
} from "@/src/components/ui/data-table";
import { cn } from "@/src/lib/utils";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, GripVertical } from "lucide-react";
import {
  DragEvent,
  MouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  useState,
} from "react";
import { IMaterial } from "../types";
import CellCommentTrigger from "@/src/components/shared/CellComment/CellCommentTrigger";
import { MaterialFilterableField, MaterialGridColumn } from "./gridColumns";
import MaterialImageCell from "./MaterialImageCell";

export interface MaterialGridGroup {
  key: string;
  label: string;
  items: IMaterial[];
}

export interface GridSort {
  key: string;
  direction: "asc" | "desc";
}

interface MaterialGridProps {
  columns: MaterialGridColumn[];
  widths: Record<string, number>;
  groups: MaterialGridGroup[];
  sort: GridSort | null;
  filterOptions: Partial<Record<MaterialFilterableField, string[]>>;
  columnFilters: Partial<Record<MaterialFilterableField, string[]>>;
  emptyMessage: string;
  onResize: (key: string, width: number) => void;
  onSort: (key: string) => void;
  onFilterChange: (field: MaterialFilterableField, value: string[]) => void;
  onEditComment: (material: IMaterial, column: MaterialGridColumn) => void;
  onResetComment: (material: IMaterial, column: MaterialGridColumn) => void;
  renderActions: (material: IMaterial) => ReactNode;
  /** Drag & drop rows; omit to turn dragging off (e.g. while sorted). */
  onMove?: (ids: string[], targetId: string, after: boolean) => void;
}

const DRAG_HINT =
  "Click and drag to move to new location (use CTRL/SHIFT to move multiple)";

const yesNo = (v: string) => (v === "true" ? "Yes" : "No");
const FLAG_FIELDS: MaterialFilterableField[] = [
  "okForColorSpecification",
  "isActive",
  "isSustainable",
];

const alignClass = (a?: MaterialGridColumn["align"]) =>
  a === "right" ? "text-right" : a === "center" ? "text-center" : "text-left";

/**
 * Read-only Material table: drag a header's right edge to resize, click a
 * header to sort, hover a cell corner to comment (PDF "Material Review"),
 * drag a row's ⋮ handle to move it (Ctrl/Shift-click for several).
 */
export default function MaterialGrid({
  columns,
  widths,
  groups,
  sort,
  filterOptions,
  columnFilters,
  emptyMessage,
  onResize,
  onSort,
  onFilterChange,
  onEditComment,
  onResetComment,
  renderActions,
  onMove,
}: MaterialGridProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string[]>([]);
  const [dragIds, setDragIds] = useState<string[]>([]);
  const [dropAt, setDropAt] = useState<{ id: string; after: boolean }>();
  const visible = groups.flatMap((g) => g.items);
  // Rows only move inside their own group (the group is the material type).
  const groupOf = (id: string) => groups.find((g) => g.items.some((m) => m.id === id))?.key;

  // Ctrl/Cmd-click toggles a row, Shift-click selects a range, plain click clears.
  const toggleSelect = (e: MouseEvent, id: string) => {
    if (e.shiftKey && selected.length) {
      const last = visible.findIndex((m) => m.id === selected[selected.length - 1]);
      const here = visible.findIndex((m) => m.id === id);
      const [a, b] = last < here ? [last, here] : [here, last];
      setSelected([...new Set([...selected, ...visible.slice(a, b + 1).map((m) => m.id)])]);
    } else if (e.ctrlKey || e.metaKey) {
      setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    } else {
      setSelected([]);
    }
  };

  const startDrag = (e: DragEvent, id: string) => {
    const ids = selected.includes(id)
      ? visible.filter((m) => selected.includes(m.id)).map((m) => m.id)
      : [id];
    setDragIds(ids);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", ids.join(","));
  };

  const endDrag = () => {
    setDragIds([]);
    setDropAt(undefined);
  };

  const drop = () => {
    if (dropAt && dragIds.length && !dragIds.includes(dropAt.id))
      onMove?.(dragIds, dropAt.id, dropAt.after);
    endDrag();
  };
  const [resizing, setResizing] = useState<string>();
  // Same left / right arrows as the other tables when columns overflow.
  const { wrapperRef, edges, scroll } = useHorizontalScroll(true);
  const totalWidth = columns.reduce(
    (s, c) => s + (widths[c.key] ?? c.width),
    0
  );

  const startResize = (e: ReactPointerEvent, key: string) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startW = widths[key];
    setResizing(key);
    const move = (ev: PointerEvent) =>
      onResize(key, startW + ev.clientX - startX);
    const up = () => {
      setResizing(undefined);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const toggleGroup = (key: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const renderCell = (m: IMaterial, col: MaterialGridColumn) => {
    if (col.key === "image") return <MaterialImageCell material={m} />;
    if (col.key === "actions") return renderActions(m);
    return col.render(m);
  };

  return (
    <div ref={wrapperRef} className="relative">
      {edges.left && (
        <ScrollEdgeButton side="left" onClick={() => scroll(-1)} />
      )}
      {edges.right && (
        <ScrollEdgeButton side="right" onClick={() => scroll(1)} />
      )}
      <div
        data-slot="table-container"
        className={cn(
          "overflow-x-auto rounded-b-lg border border-t-0 border-light-dark bg-white",
          resizing && "cursor-col-resize select-none"
        )}
      >
        <table
          data-column-resize="off"
          className="table-fixed border-collapse text-sm"
          style={{ width: totalWidth }}
        >
          <colgroup>
            {columns.map((c) => (
              <col key={c.key} style={{ width: widths[c.key] ?? c.width }} />
            ))}
          </colgroup>
          <thead>
            <tr className="bg-[#5098D5] text-white">
              {columns.map((c) => {
                const active = sort?.key === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={
                      active
                        ? sort.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                    className={cn(
                      "relative border-r border-white/30 px-3 py-3 align-middle font-medium last:border-r-0",
                      alignClass(c.align)
                    )}
                  >
                    {c.sortValue ? (
                      <button
                        type="button"
                        onClick={() => onSort(c.key)}
                        title="Click to sort"
                        className={cn(
                          "inline-flex items-center gap-1 text-left leading-tight",
                          c.align === "right" && "flex-row-reverse"
                        )}
                      >
                        {c.header}
                        {active &&
                          (sort.direction === "asc" ? (
                            <ArrowUp className="size-3.5" />
                          ) : (
                            <ArrowDown className="size-3.5" />
                          ))}
                      </button>
                    ) : (
                      c.header
                    )}
                    {/* Resize handle on the column's right border. */}
                    <span
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={`Resize ${c.header}`}
                      onPointerDown={(e) => startResize(e, c.key)}
                      onDoubleClick={() => onResize(c.key, c.width)}
                      title="Drag to resize · double-click to reset"
                      className={cn(
                        "absolute -right-1 top-0 z-10 h-full w-2 cursor-col-resize",
                        "after:absolute after:left-1/2 after:top-1/4 after:h-1/2 after:w-0.5 after:-translate-x-1/2 after:rounded after:bg-white/0 hover:after:bg-white",
                        resizing === c.key && "after:bg-white"
                      )}
                    />
                  </th>
                );
              })}
            </tr>
            <tr className="bg-[#F5F1EC]">
              {columns.map((c) => (
                <th
                  key={c.key}
                  className="border-b border-r border-light-dark px-3 py-2 text-xs font-normal last:border-r-0"
                >
                  {c.filterField && (
                    <ColumnFilterSelect
                      value={columnFilters[c.filterField] ?? []}
                      options={filterOptions[c.filterField] ?? []}
                      onChange={(v) => onFilterChange(c.filterField!, v)}
                      renderLabel={
                        FLAG_FIELDS.includes(c.filterField) ? yesNo : undefined
                      }
                    />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="h-40 text-center text-secondary-gary"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
            {groups.map((g) => {
              const open = !collapsed.has(g.key);
              return [
                <tr key={`g-${g.key}`} className="bg-light/70">
                  <td
                    colSpan={columns.length}
                    className="border-b border-light-dark px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => toggleGroup(g.key)}
                      className="sticky left-3 flex items-center gap-1.5 font-semibold text-secondary-dark"
                    >
                      {open ? (
                        <ChevronDown className="size-4" />
                      ) : (
                        <ChevronRight className="size-4" />
                      )}
                      {g.label}
                      <span className="rounded bg-white px-1.5 text-xs font-medium text-secondary-gary">
                        {g.items.length}
                      </span>
                    </button>
                  </td>
                </tr>,
                ...(open && g.items.length === 0
                  ? [
                      <tr key={`e-${g.key}`}>
                        <td
                          colSpan={columns.length}
                          className="border-b border-light-dark px-10 py-3 text-xs text-secondary-gary"
                        >
                          No materials yet under this type.
                        </td>
                      </tr>,
                    ]
                  : []),
                ...(open
                  ? g.items.map((m) => (
                      <tr
                        key={m.id}
                        onDragOver={(e) => {
                          if (!dragIds.length || groupOf(dragIds[0]) !== g.key) return;
                          e.preventDefault();
                          const rect = e.currentTarget.getBoundingClientRect();
                          setDropAt({ id: m.id, after: e.clientY > rect.top + rect.height / 2 });
                        }}
                        onDrop={drop}
                        className={cn(
                          "group/row hover:bg-primary/5",
                          dragIds.includes(m.id) && "opacity-40",
                          selected.includes(m.id) && "bg-primary/5",
                          dropAt?.id === m.id &&
                            (dropAt.after
                              ? "shadow-[inset_0_-2px_0_var(--primary)]"
                              : "shadow-[inset_0_2px_0_var(--primary)]")
                        )}
                      >
                        {columns.map((c, i) => {
                          const comment = m.cellComments?.[c.key];
                          const commentable = c.commentable !== false;
                          return (
                            <td
                              key={c.key}
                              style={
                                comment?.color
                                  ? { backgroundColor: comment.color }
                                  : undefined
                              }
                              className={cn(
                                "group/cell relative border-b border-r border-light-dark px-3 py-2.5 align-top text-secondary-gary last:border-r-0",
                                // Full text, wrapped — never truncated.
                                "whitespace-pre-wrap [overflow-wrap:anywhere]",
                                i === 0 && onMove && "pl-6",
                                alignClass(c.align)
                              )}
                            >
                              {i === 0 && onMove && (
                                <span
                                  draggable
                                  title={DRAG_HINT}
                                  aria-label="Drag to move row"
                                  onDragStart={(e) => startDrag(e, m.id)}
                                  onDragEnd={endDrag}
                                  onClick={(e) => toggleSelect(e, m.id)}
                                  className={cn(
                                    "absolute left-0 top-0 flex h-full w-4 cursor-grab items-center justify-center bg-secondary/10 text-secondary-gary transition-opacity active:cursor-grabbing",
                                    selected.includes(m.id)
                                      ? "bg-primary/20 text-primary opacity-100"
                                      : "opacity-0 group-hover/row:opacity-100"
                                  )}
                                >
                                  <GripVertical className="size-3.5" />
                                </span>
                              )}
                              {renderCell(m, c)}
                              {commentable && (
                                <CellCommentTrigger
                                  comment={comment}
                                  onEdit={() => onEditComment(m, c)}
                                  onReset={() => onResetComment(m, c)}
                                />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  : []),
              ];
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
