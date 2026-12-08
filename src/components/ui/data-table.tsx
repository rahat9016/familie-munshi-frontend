import { ChevronDown, ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import { Fragment, ReactNode, useEffect, useRef, useState } from "react";

import { clearFilters } from "@/src/lib/redux/features/filter/filterSlice";
import { useAppDispatch } from "@/src/lib/redux/hooks";
import { cn } from "@/src/lib/utils";
import { usePathname, useRouter } from "next/navigation";
import Pagination from "../shared/Pagination";
import Paragraph from "../shared/Paragraph";
import StatusFilter from "../shared/StatusFilter/StatusFilter";
import TableTopBarHeader from "../shared/TableTopBarHeader";
import { Button } from "./button";
import { Input } from "./input";
import { Skeleton } from "./skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

/** Table search box: full width on small screens, wide fixed width from lg. */
const SEARCH_BOX_CLASS =
  "flex items-center border border-light-dark px-3 rounded-[6px] h-11 w-full lg:w-[26rem] xl:w-[32rem]";

// Types
export interface ColumnDef<T> {
  header: ReactNode;
  accessorKey: keyof T;
  sortable?: boolean;
  align?: "left" | "right" | "center";
  /** Allow this cell's content to wrap onto multiple lines instead of being truncated. */
  wrap?: boolean;
  /** Content shown in the optional per-column filter row (see `showColumnFilters`). Omit for a blank cell. */
  filterLabel?: ReactNode;
  /**
   * Group label shown in an extra header row above this column. Adjacent
   * columns with the same label share one spanning cell (e.g. "Size Type"
   * over D / US / UK); ungrouped columns span both header rows.
   */
  headerGroup?: string;
  /** Strip cell padding so content (e.g. an image) can fill the full width/height of the column. */
  noPadding?: boolean;
  cell?: (value: T[keyof T], row: T) => React.ReactNode;
}

/** One collapsible section of rows (see `groups`). */
export interface DataTableGroup<T> {
  /** Stable id — drives the collapsed/expanded state. */
  key: string;
  label: ReactNode;
  items: T[];
}

export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  /** Flat rows. Ignored when `groups` is set. */
  data?: T[];
  /**
   * Render rows under collapsible group headers instead of a flat list.
   * Grouped tables show every row at once, so the pagination bar is hidden.
   */
  groups?: DataTableGroup<T>[];
  /** Shown inside an expanded group that has no rows. */
  groupEmptyMessage?: ReactNode;
  tabs?: {
    name: string;
    route?: string;
  }[];
  /**
   * "default" — page level table: top bar, toolbar and pagination.
   * "plain"   — embedded table only, for dashboard boards / cards / modals.
   */
  variant?: "default" | "plain";
  /**
   * Default variant only: compact padding and rows that grow with their
   * content (from a smaller minimum) instead of a fixed tall row.
   */
  dense?: boolean;
  isLoading?: boolean;
  totalItems?: number;
  currentPage?: number;
  itemsPerPage?: number;
  onPageChange?: (page: number) => void;
  setItemsPerPage?: ((page: string | number) => void) | undefined;
  createTitle?: string;
  title?: string;
  icon?: ReactNode;
  subtitle?: string;
  searchValue?: string;
  tableTitle?: string;
  onSearchChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  showSearch?: boolean;
  isShowStatus?: boolean;
  searchPlaceholder?: string;
  setIsModalOpen?: (isOpen: boolean) => void;
  IsCreate?: boolean;
  routeURL?: string;
  setSelectedId?: (id: string) => void;
  options?: { value: string; label: string }[];
  rightComponents?: ReactNode;
  statusOptions?: { label: string; value: string }[];
  /** Render an extra header row with each column's `filterLabel` (default variant only). */
  showColumnFilters?: boolean;
  /** Display names for id segments in the breadcrumb (`{ [id]: name }`). */
  breadcrumbLabels?: Record<string, string | undefined>;
  /**
   * Left / right arrow buttons on the table edges whenever columns overflow
   * (default variant only). They follow the viewport while scrolling down.
   */
  scrollButtons?: boolean;
}

/** Tracks whether the table's horizontal scroller can move left / right. */
export function useHorizontalScroll(enabled: boolean) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLElement | null>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    if (!enabled) return;
    const el = wrapperRef.current?.querySelector<HTMLElement>(
      '[data-slot="table-container"]'
    );
    if (!el) return;
    scrollerRef.current = el;
    const update = () =>
      setEdges((prev) => {
        const next = {
          left: el.scrollLeft > 4,
          right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
        };
        return prev.left === next.left && prev.right === next.right ? prev : next;
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [enabled]);

  const scroll = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.6, behavior: "smooth" });
  };

  return { wrapperRef, edges, scroll };
}

/** Edge arrow: full-height overlay strip; the button sticks mid-viewport. */
export function ScrollEdgeButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-y-0 z-20 flex w-12",
        side === "left" ? "left-0 justify-start" : "right-0 justify-end"
      )}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={side === "left" ? "Scroll table left" : "Scroll table right"}
        title={side === "left" ? "Show columns on the left" : "Show more columns on the right"}
        className={cn(
          "pointer-events-auto sticky top-[50vh] mt-14 mb-4 inline-flex size-10 items-center justify-center self-start rounded-full border border-light-dark bg-white/95 text-primary shadow-md transition-colors hover:bg-primary hover:text-white",
          side === "left" ? "ml-1" : "mr-1"
        )}
      >
        <Icon className="size-5" />
      </button>
    </div>
  );
}

export function DataTable<T>({
  columns,
  data = [],
  groups,
  groupEmptyMessage = "No data found",
  tabs = [],
  variant = "default",
  dense = false,
  isLoading = false,
  totalItems = 0,
  currentPage = 1,
  itemsPerPage = 10,
  onPageChange,
  setItemsPerPage,
  title,
  icon,
  setIsModalOpen,
  IsCreate = false,
  createTitle = "Create",
  routeURL,
  showSearch = true,
  searchValue,
  tableTitle,
  onSearchChange,
  searchPlaceholder = "Searching...",
  rightComponents,
  statusOptions,
  isShowStatus = true,
  showColumnFilters = false,
  breadcrumbLabels,
  scrollButtons = true,
}: DataTableProps<T>) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const pathname = usePathname();
  const isPlain = variant === "plain";
  const isDense = !isPlain && dense;
  const { wrapperRef, edges, scroll } = useHorizontalScroll(!isPlain && scrollButtons);
  const rowHeightClass = isPlain ? "h-12" : isDense ? "h-20" : "h-18";
  const cellPadX = isDense ? "px-3" : "px-5";
  const skeletonRows = isPlain ? 4 : itemsPerPage;
  const isGrouped = !!groups;
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    () => new Set()
  );

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const headRowClass = isPlain
    ? "bg-light/70 h-11 hover:bg-light/70 border-b border-light-dark"
    : "bg-[#5098D5] h-15 border border-light-dark border-b-[3px] border-b-[#5098D5]";

  const headCellClass = (index: number) =>
    isPlain
      ? "font-semibold text-[11px] uppercase tracking-wide text-secondary-gary px-4 whitespace-nowrap"
      : `font-medium text-sm text-white ${cellPadX} py-2 whitespace-nowrap leading-tight align-middle ${
          index < columns.length - 1 ? "border-r border-white/30" : ""
        }`;

  // Top header row when columns carry `headerGroup`: one cell per run of
  // same-group columns, one rowSpan=2 cell per ungrouped column.
  const hasHeaderGroups = columns.some((c) => c.headerGroup);
  const headerGroupCells: { group?: string; start: number; span: number }[] =
    [];
  columns.forEach((column, index) => {
    const last = headerGroupCells[headerGroupCells.length - 1];
    if (column.headerGroup && last?.group === column.headerGroup) last.span++;
    else
      headerGroupCells.push({
        group: column.headerGroup,
        start: index,
        span: 1,
      });
  });

  const renderRow = (row: T, rowKey: string) => (
    <TableRow
      className={
        isPlain
          ? "h-12 even:bg-light/40 hover:bg-primary/5 transition-colors"
          : rowHeightClass
      }
      key={rowKey}
    >
      {columns.map((column, idx) => {
        const value = row[column.accessorKey];
        const borderR =
          !isPlain && idx < columns.length - 1
            ? "border-r border-light-dark"
            : "";
        return (
          <TableCell
            key={`${rowKey}-${idx}-${String(column.accessorKey)}`}
            className={cn(
              isPlain
                ? "whitespace-nowrap px-4 py-2.5 text-sm text-secondary-gary border-b border-light-dark/60"
                : column.wrap
                ? `whitespace-normal break-words ${isDense ? "align-middle py-2" : "align-top py-3"} ${cellPadX} text-sm text-secondary-gary border-b border-light-dark ${borderR}`
                : `max-w-50 truncate whitespace-nowrap ${cellPadX} ${isDense ? "py-2" : ""} text-sm text-secondary-gary border-b border-light-dark ${borderR}`,
              alignClass(column),
              column.noPadding && "p-0 relative"
            )}
          >
            {column?.cell ? column.cell(value, row) : (value as React.ReactNode)}
          </TableCell>
        );
      })}
    </TableRow>
  );

  const emptyRow = (
    <TableRow>
      <TableCell
        colSpan={columns.length}
        className={`w-full text-center ${
          isPlain ? "h-32 text-sm text-secondary-gary" : "h-[50vh]"
        }`}
      >
        No data found
      </TableCell>
    </TableRow>
  );

  return (
    <>
      {!isPlain && (title || icon || IsCreate) && (
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-3 bg-white border border-light-dark rounded-lg px-5 py-4">
          <TableTopBarHeader
            title={title}
            icon={icon}
            segmentLabels={breadcrumbLabels}
          />

          {IsCreate && (
            <Button
              className="text-white font-inter text-sm font-medium bg-primary hover:bg-primary/90 h-11 gap-1.5 px-6! rounded-lg shadow-sm transition-colors lg:ml-auto"
              onClick={() => {
                if (routeURL) {
                  router.push(routeURL);
                } else if (setIsModalOpen) {
                  setIsModalOpen(true);
                }
              }}
            >
              <Plus className="size-4 text-white" /> {createTitle}
            </Button>
          )}
        </div>
      )}

      <div>
        {/* clip, not auto: a scroll container here would trap the sticky arrows */}
        <div className="w-full overflow-x-clip">
          {!isPlain &&
            (tableTitle ||
              tabs.length > 0 ||
              showSearch ||
              rightComponents ||
              isShowStatus) && (
            <div
              id="table-tab"
              className="bg-white p-5 rounded-t-lg border border-light-dark"
            >
              <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
                {tableTitle && (
                  <Paragraph className="text-sm xl:text-xl  text-secondary-dark font-semibold">
                    {tableTitle}
                  </Paragraph>
                )}
                <div className="flex w-full lg:w-auto items-center gap-3">
                  {tabs.length > 0 ? (
                    <div className="overflow-hidden rounded-sm border border-light-dark h-11">
                      {tabs.map((tab) => (
                        <Button
                          key={tab.name}
                          className={`h-full text-secondary-dark rounded-none cursor-pointer text-sm font-medium  ${
                            pathname === tab.route
                              ? "bg-primary text-white"
                              : "bg-transparent hover:bg-transparent"
                          }`}
                          onClick={() => {
                            router.push(tab.route as string);
                            dispatch(clearFilters());
                          }}
                        >
                          {tab.name}
                        </Button>
                      ))}
                    </div>
                  ) : (
                    showSearch && (
                      <div className={SEARCH_BOX_CLASS}>
                        <Search className="text-[#BDBDBD]" />
                        <Input
                          placeholder={searchPlaceholder}
                          value={searchValue}
                          onChange={onSearchChange}
                          className="border-none shadow-none focus-visible:ring-0 placeholder:text-[#BDBDBD] bg-transparent"
                        />
                      </div>
                    )
                  )}
                </div>

                <div className="flex w-full lg:w-auto items-center gap-3">
                  {tabs.length > 0 && showSearch && (
                    <div className={SEARCH_BOX_CLASS}>
                      <Search className="text-[#BDBDBD]" />
                      <Input
                        placeholder={searchPlaceholder}
                        value={searchValue}
                        onChange={onSearchChange}
                        className="border-none shadow-none focus-visible:ring-0 placeholder:text-[#BDBDBD] bg-transparent"
                      />
                    </div>
                  )}
                  {rightComponents}
                  {isShowStatus && (
                    <StatusFilter statusOptions={statusOptions} />
                  )}
                </div>
              </div>
            </div>
          )}

          <div ref={wrapperRef} className="relative">
          {edges.left && <ScrollEdgeButton side="left" onClick={() => scroll(-1)} />}
          {edges.right && <ScrollEdgeButton side="right" onClick={() => scroll(1)} />}
          <Table className="min-w-full border-collapse">
            <TableHeader>
              {hasHeaderGroups ? (
                <>
                  <TableRow className={cn(headRowClass, "h-10 border-b-0")}>
                    {headerGroupCells.map((cell) =>
                      cell.group ? (
                        <TableHead
                          key={cell.start}
                          colSpan={cell.span}
                          className={cn(
                            headCellClass(cell.start + cell.span - 1),
                            "text-center border-b border-white/30"
                          )}
                        >
                          {cell.group}
                        </TableHead>
                      ) : (
                        <TableHead
                          key={cell.start}
                          rowSpan={2}
                          className={cn(
                            headCellClass(cell.start),
                            alignClass(columns[cell.start])
                          )}
                        >
                          {columns[cell.start].header}
                        </TableHead>
                      )
                    )}
                  </TableRow>
                  <TableRow className={cn(headRowClass, "h-10")}>
                    {columns.map((column, index) =>
                      column.headerGroup ? (
                        <TableHead
                          key={index}
                          className={cn(
                            headCellClass(index),
                            "px-2",
                            alignClass(column)
                          )}
                        >
                          {column.header}
                        </TableHead>
                      ) : null
                    )}
                  </TableRow>
                </>
              ) : (
                <TableRow className={headRowClass}>
                  {columns.map((column, index) => (
                    <TableHead
                      key={index}
                      className={cn(headCellClass(index), alignClass(column))}
                    >
                      {column.header}
                    </TableHead>
                  ))}
                </TableRow>
              )}

              {!isPlain && showColumnFilters && (
                <TableRow className="bg-primary/5 h-auto hover:bg-primary/5 border-b border-light-dark">
                  {columns.map((column, index) => (
                    <TableCell
                      key={index}
                      className={`p-3 align-top text-secondary-gary font-medium whitespace-nowrap ${
                        index < columns.length - 1
                          ? "border-r border-light-dark"
                          : ""
                      } ${alignClass(column)}`}
                    >
                      {column.filterLabel}
                    </TableCell>
                  ))}
                </TableRow>
              )}
            </TableHeader>

            <TableBody
              className={
                isPlain ? "bg-white" : "border border-light-dark bg-white"
              }
            >
              {isLoading ? (
                Array.from({ length: skeletonRows }).map((_, rowIndex) => (
                  <TableRow
                    className={rowHeightClass}
                    key={`skeleton-${rowIndex}`}
                  >
                    {columns.map((_, colIndex) => (
                      <TableCell key={colIndex} className="max-w-50">
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : isGrouped ? (
                groups.length === 0 ? (
                  emptyRow
                ) : (
                  groups.map((group) => {
                    const isCollapsed = collapsedGroups.has(group.key);
                    return (
                      <Fragment key={group.key}>
                        <TableRow className="bg-light hover:bg-light border-y border-light-dark">
                          <TableCell colSpan={columns.length} className="p-0">
                            <button
                              type="button"
                              onClick={() => toggleGroup(group.key)}
                              className="w-full flex items-center gap-2 py-2.5 px-5 text-sm font-semibold text-secondary-dark hover:bg-light-dark/40 transition-colors cursor-pointer"
                            >
                              {isCollapsed ? (
                                <ChevronRight className="size-4 text-primary" />
                              ) : (
                                <ChevronDown className="size-4 text-primary" />
                              )}
                              {group.label}
                              <span className="rounded-full border border-light-dark bg-white px-2 py-0.5 text-xs font-medium text-secondary-gary">
                                {group.items.length.toString().padStart(2, "0")}
                              </span>
                            </button>
                          </TableCell>
                        </TableRow>

                        {!isCollapsed && group.items.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={columns.length}
                              className="py-4 px-5 text-sm text-secondary-gary italic border-b border-light-dark"
                            >
                              {groupEmptyMessage}
                            </TableCell>
                          </TableRow>
                        )}

                        {!isCollapsed &&
                          group.items.map((row, rowIndex) =>
                            renderRow(row, `${group.key}-${rowIndex}`)
                          )}
                      </Fragment>
                    );
                  })
                )
              ) : data.length === 0 ? (
                emptyRow
              ) : (
                data.map((row, rowIndex) => renderRow(row, String(rowIndex)))
              )}
            </TableBody>
          </Table>
          </div>
        </div>

        {!isPlain && !isGrouped && (
          <div className="bg-white border border-t-0 border-light-dark  rounded-b-lg">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange ?? (() => {})}
              itemsPerPage={itemsPerPage}
              totalItems={totalItems}
              setItemsPerPage={setItemsPerPage}
            />
          </div>
        )}
      </div>
    </>
  );
}

/** Column alignment — "actions" keeps its right alignment on page level tables */
function alignClass<T>(column: ColumnDef<T>) {
  if (column.align === "right") return "text-end";
  if (column.align === "center") return "text-center";
  if (column.align === "left") return "text-start";
  return column.accessorKey === "actions" ? "text-end" : "text-start";
}
