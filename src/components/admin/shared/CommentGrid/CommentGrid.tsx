"use client";

import { ColumnFilterSelect } from "@/src/components/admin/shared/ColumnFilterSelect";
import CellCommentTrigger from "@/src/components/shared/CellComment/CellCommentTrigger";
import {
  ScrollEdgeButton,
  useHorizontalScroll,
} from "@/src/components/ui/data-table";
import { cn } from "@/src/lib/utils";
import { ICellComment } from "@/src/types/common/cellComment";
import { ChevronDown, ChevronRight, GripVertical } from "lucide-react";
import {
  CSSProperties,
  DragEvent,
  Fragment,
  MouseEvent,
  ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export interface CommentGridColumn<T> {
  key: string;
  header: string;
  /** Label spanning neighbouring columns, shown above their headers. */
  group?: string;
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
  /** Extra classes for one body cell (e.g. greyed-out locked cells). */
  cellClassName?: (row: T) => string | false | undefined;
}

/** Collapsible block of rows (e.g. BOM sections). */
export interface CommentGridGroup {
  key: string;
  label: ReactNode;
  /** Shown next to the label (e.g. remove section). */
  actions?: ReactNode;
  /** Last row of the group (e.g. "+ row"). */
  footer?: ReactNode;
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
  /** The first N columns stay visible while scrolling sideways. */
  frozen?: number;
  /** Show rows in these groups (in this order); `groupOf` says where a row goes. */
  groups?: CommentGridGroup[];
  groupOf?: (row: T) => string;
  /** Told which rows the filters leave visible (store in a ref, not state). */
  onVisibleChange?: (rows: T[]) => void;
  /** Show "Displaying N results" under the table. */
  showCount?: boolean;
  /** Existing comments can be read but not added, edited or reset (e.g. an approved BOM). */
  readOnlyComments?: boolean;
  /** Center every header label, whatever the column's body alignment. */
  centerHeaders?: boolean;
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
  frozen = 0,
  groups,
  groupOf,
  onVisibleChange,
  showCount = false,
  readOnlyComments = false,
  centerHeaders = false,
}: CommentGridProps<T>) {
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [dragIds, setDragIds] = useState<string[]>([]);
  const [dropAt, setDropAt] = useState<{ id: string; after: boolean }>();
  const [dragCol, setDragCol] = useState<string>();
  const [colDrop, setColDrop] = useState<{ key: string; after: boolean }>();
  const [collapsed, setCollapsed] = useState<string[]>([]);

  // Frozen columns: each one sticks at the summed width of those before it.
  const headRefs = useRef<(HTMLTableCellElement | null)[]>([]);
  const [lefts, setLefts] = useState<number[]>([]);
  const frozenKeys = columns.slice(0, frozen).map((c) => c.key).join("|");
  useLayoutEffect(() => {
    if (!frozen) return;
    const ths = headRefs.current.slice(0, frozen).filter((t): t is HTMLTableCellElement => !!t);
    const measure = () => {
      let x = 0;
      const next = ths.map((th) => {
        const left = x;
        x += th.offsetWidth;
        return left;
      });
      setLefts((prev) =>
        prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next
      );
    };
    const observer = new ResizeObserver(measure);
    ths.forEach((th) => observer.observe(th));
    return () => observer.disconnect();
  }, [frozen, frozenKeys]);

  const sticky = (i: number): CSSProperties | undefined =>
    i < frozen ? { position: "sticky", left: lefts[i] ?? 0, zIndex: 2 } : undefined;
  const lastFrozen = (i: number) =>
    i === frozen - 1 && "shadow-[2px_0_0_rgba(15,23,42,0.12)]";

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

  useEffect(() => onVisibleChange?.(visible), [visible, onVisibleChange]);

  // While a column filter is set, groups left without rows are hidden.
  const filtering = Object.values(filters).some((v) => v?.length);
  const sections = groups
    ? groups
        .map((group) => ({
          group,
          rows: visible.filter((r) => groupOf?.(r) === group.key),
        }))
        .filter((s) => !filtering || s.rows.length > 0)
    : [{ group: undefined, rows: visible }];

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
              {columns.map((c, i) => (
                <th
                  key={c.key}
                  ref={(el) => {
                    headRefs.current[i] = el;
                  }}
                  style={sticky(i)}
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
                    i < frozen && "bg-[#5098D5]",
                    lastFrozen(i),
                    alignClass(centerHeaders ? "center" : c.align),
                    c.minWidth
                  )}
                >
                  {/* Inside the cell, not a row of its own: resizing needs one header cell per column. */}
                  {c.group && (
                    <span className="-mx-3 -mt-3 mb-2 block h-6 whitespace-nowrap border-b border-white/30 bg-black/10 px-3 leading-6">
                      {columns[i - 1]?.group !== c.group && c.group}
                    </span>
                  )}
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
              {columns.map((c, i) => (
                <td
                  key={c.key}
                  style={sticky(i)}
                  className={cn(
                    "border-b border-r border-light-dark px-3 py-2 text-xs last:border-r-0",
                    i < frozen && "bg-[#F5F1EC]",
                    lastFrozen(i)
                  )}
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
            {(groups ? sections.length === 0 : visible.length === 0) && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="h-32 text-center text-secondary-gary"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
            {sections.map(({ group, rows: groupRows }) => {
              const open = !group || !collapsed.includes(group.key);
              return (
                <Fragment key={group?.key ?? "all"}>
                  {group && (
                    <tr className="bg-light/80">
                      <td
                        colSpan={columns.length}
                        className="border-b border-light-dark px-3 py-1.5"
                      >
                        {/* Sticky so the label stays in view while scrolling sideways. */}
                        <div className="sticky left-3 inline-flex items-center gap-3">
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() =>
                              setCollapsed((c) =>
                                c.includes(group.key)
                                  ? c.filter((k) => k !== group.key)
                                  : [...c, group.key]
                              )
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-secondary"
                          >
                            {open ? (
                              <ChevronDown className="size-3.5" />
                            ) : (
                              <ChevronRight className="size-3.5" />
                            )}
                            {group.label} ({groupRows.length})
                          </button>
                          {group.actions}
                        </div>
                      </td>
                    </tr>
                  )}
                  {open &&
                    groupRows.map((row) => (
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
                      style={{
                        ...sticky(i),
                        ...(comment?.color ? { backgroundColor: comment.color } : {}),
                      }}
                      className={cn(
                        "group/cell relative border-b border-r border-light-dark px-3 py-2.5 align-top text-secondary-gary last:border-r-0",
                        "whitespace-pre-wrap [overflow-wrap:anywhere]",
                        i === 0 && onMove && "pl-6",
                        // h-px lets the content's 100% height follow the row.
                        c.noPadding && "h-px p-0",
                        alignClass(c.align),
                        i < frozen && "bg-white",
                        lastFrozen(i),
                        c.cellClassName?.(row)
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
                          readOnly={readOnlyComments}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
                    ))}
                  {open && group?.footer && (
                    <tr>
                      <td colSpan={columns.length} className="border-b border-light-dark px-3 py-1.5">
                        <div className="sticky left-3 inline-flex">{group.footer}</div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {showCount && (
        <p className="px-3 py-2 text-xs text-secondary-gary">
          Displaying {visible.length} results
        </p>
      )}
      {selected.length > 1 && (
        <p className="border-t border-light-dark px-3 py-2 text-xs text-secondary-gary">
          {selected.length} rows selected — drag one to move them all.
        </p>
      )}
    </div>
  );
}
