"use client";

import { ColumnFilterSelect } from "@/src/components/admin/shared/ColumnFilterSelect";
import CellCommentTrigger from "@/src/components/shared/CellComment/CellCommentTrigger";
import {
  ScrollEdgeButton,
  useHorizontalScroll,
} from "@/src/components/ui/data-table";
import { cn } from "@/src/lib/utils";
import { ICellComment } from "@/src/types/common/cellComment";
import { GripVertical } from "lucide-react";
import { DragEvent, MouseEvent, ReactNode, useMemo, useState } from "react";

export interface CommentGridColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  /**
   * Text used by the "All" filter under the header; omit for no filter.
   * Return a list when a cell holds several values (any match counts).
   */
  filterValue?: (row: T) => string | string[];
  align?: "left" | "center" | "right";
  /** Tailwind min-width class, e.g. "min-w-48". */
  minWidth?: string;
  /** Content fills the whole cell, edge to edge (images). */
  noPadding?: boolean;
  /** False for cells that can't carry a comment (actions). */
  commentable?: boolean;
}

interface CommentGridProps<
  T extends { id: string; cellComments?: Record<string, ICellComment> },
> {
  columns: CommentGridColumn<T>[];
  rows: T[];
  emptyMessage?: string;
  /** Move `ids` before/after `targetId` (drag & drop). */
  onMove?: (ids: string[], targetId: string, after: boolean) => void;
  /** Drop column `key` before/after `targetKey` (drag a header). */
  onColumnMove?: (key: string, targetKey: string, after: boolean) => void;
  onEditComment: (row: T, column: CommentGridColumn<T>) => void;
  onResetComment: (row: T, column: CommentGridColumn<T>) => void;
}

const DRAG_HINT =
  "Click and drag to move to new location (use CTRL/SHIFT to move multiple)";

const alignClass = (a?: "left" | "center" | "right") =>
  a === "right" ? "text-right" : a === "center" ? "text-center" : "text-left";

/**
 * Table with the client's review behaviours: "All" filters under the
 * headers, ⋮ row handle to drag rows (Ctrl/Shift-click for several), and a
 * comment dot in every cell's corner. Columns resize via the app-wide
 * resizer (drag a header border).
 */
export default function CommentGrid<
  T extends { id: string; cellComments?: Record<string, ICellComment> },
>({
  columns,
  rows,
  emptyMessage = "No data found",
  onMove,
  onColumnMove,
  onEditComment,
  onResetComment,
}: CommentGridProps<T>) {
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [dragIds, setDragIds] = useState<string[]>([]);
  const [dropAt, setDropAt] = useState<{ id: string; after: boolean }>();
  const [dragCol, setDragCol] = useState<string>();
  const [colDrop, setColDrop] = useState<{ key: string; after: boolean }>();
  // Left / right arrows when columns overflow (same as the other tables).
  const { wrapperRef, edges, scroll } = useHorizontalScroll(true);

  const options = useMemo(() => {
    const map: Record<string, string[]> = {};
    columns.forEach((c) => {
      if (c.filterValue)
        map[c.key] = [
          ...new Set(rows.flatMap((r) => c.filterValue!(r)).filter(Boolean)),
        ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    });
    return map;
  }, [columns, rows]);

  const visible = useMemo(
    () =>
      rows.filter((r) =>
        columns.every((c) => {
          const picked = filters[c.key];
          return (
            !picked?.length ||
            !c.filterValue ||
            [c.filterValue(r)].flat().some((v) => picked.includes(v))
          );
        })
      ),
    [rows, columns, filters]
  );

  const toggleSelect = (e: MouseEvent, id: string) => {
    if (e.shiftKey && selected.length) {
      const last = visible.findIndex(
        (r) => r.id === selected[selected.length - 1]
      );
      const here = visible.findIndex((r) => r.id === id);
      const [a, b] = last < here ? [last, here] : [here, last];
      setSelected([
        ...new Set([...selected, ...visible.slice(a, b + 1).map((r) => r.id)]),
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
      ? visible.filter((r) => selected.includes(r.id)).map((r) => r.id)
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

  return (
    <div ref={wrapperRef} className="relative">
      {edges.left && (
        <ScrollEdgeButton side="left" onClick={() => scroll(-1)} />
      )}
      {edges.right && (
        <ScrollEdgeButton side="right" onClick={() => scroll(1)} />
      )}
      <div data-slot="table-container" className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-[#5098D5] text-white">
              {columns.map((c) => (
                <th
                  key={c.key}
                  onDragOver={(e) => {
                    // The actions column (no comments) stays where it is.
                    if (!dragCol || c.commentable === false) return;
                    e.preventDefault();
                    const rect = e.currentTarget.getBoundingClientRect();
                    setColDrop({
                      key: c.key,
                      after: e.clientX > rect.left + rect.width / 2,
                    });
                  }}
                  onDrop={() => {
                    if (dragCol && colDrop && dragCol !== colDrop.key)
                      onColumnMove?.(dragCol, colDrop.key, colDrop.after);
                    setDragCol(undefined);
                    setColDrop(undefined);
                  }}
                  className={cn(
                    dragCol === c.key && "opacity-50",
                    dragCol &&
                      colDrop?.key === c.key &&
                      (colDrop.after
                        ? "shadow-[inset_-3px_0_0_#facc15]"
                        : "shadow-[inset_3px_0_0_#facc15]"),
                    "border-r border-white/30 px-3 py-3 text-xs font-semibold last:border-r-0",
                    alignClass(c.align),
                    c.minWidth
                  )}
                >
                  {/* Only the label drags: the border is the resize handle. */}
                  {onColumnMove && c.commentable !== false ? (
                    <span
                      draggable
                      title="Drag to move this column"
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", c.key);
                        setDragCol(c.key);
                      }}
                      onDragEnd={() => {
                        setDragCol(undefined);
                        setColDrop(undefined);
                      }}
                      className="cursor-grab active:cursor-grabbing"
                    >
                      {c.header}
                    </span>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
            </tr>
            <tr className="bg-[#F5F1EC]">
              {columns.map((c) => (
                <td
                  key={c.key}
                  className="border-b border-r border-light-dark px-3 py-2 text-xs last:border-r-0"
                >
                  {c.filterValue && (
                    <ColumnFilterSelect
                      value={filters[c.key] ?? []}
                      options={options[c.key] ?? []}
                      onChange={(v) =>
                        setFilters((f) => ({ ...f, [c.key]: v }))
                      }
                    />
                  )}
                </td>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="h-32 text-center text-secondary-gary"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
            {visible.map((row) => (
              <tr
                key={row.id}
                onDragOver={(e) => {
                  if (!dragIds.length) return;
                  e.preventDefault();
                  const rect = e.currentTarget.getBoundingClientRect();
                  setDropAt({
                    id: row.id,
                    after: e.clientY > rect.top + rect.height / 2,
                  });
                }}
                onDrop={drop}
                className={cn(
                  "group/row hover:bg-primary/5",
                  dragIds.includes(row.id) && "opacity-40",
                  selected.includes(row.id) && "bg-primary/5",
                  dropAt?.id === row.id &&
                    (dropAt.after
                      ? "shadow-[inset_0_-2px_0_var(--primary)]"
                      : "shadow-[inset_0_2px_0_var(--primary)]")
                )}
              >
                {columns.map((c, i) => {
                  const comment = row.cellComments?.[c.key];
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
                        "whitespace-pre-wrap [overflow-wrap:anywhere]",
                        i === 0 && onMove && "pl-6",
                        // h-px lets the content's 100% height follow the row.
                        c.noPadding && "h-px p-0",
                        alignClass(c.align)
                      )}
                    >
                      {i === 0 && onMove && (
                        <span
                          draggable
                          title={DRAG_HINT}
                          aria-label="Drag to move row"
                          onDragStart={(e) => startDrag(e, row.id)}
                          onDragEnd={endDrag}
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
                      )}
                      {c.render(row)}
                      {commentable && (
                        <CellCommentTrigger
                          comment={comment}
                          onEdit={() => onEditComment(row, c)}
                          onReset={() => onResetComment(row, c)}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected.length > 1 && (
        <p className="border-t border-light-dark px-3 py-2 text-xs text-secondary-gary">
          {selected.length} rows selected — drag one to move them all.
        </p>
      )}
    </div>
  );
}
