"use client";

import { useEffect } from "react";

/** How close (px) to a header's right border the pointer must be to resize. */
const EDGE = 6;
const MIN_WIDTH = 48;

/** Tables that handle resizing themselves opt out with this attribute. */
const OPT_OUT = "[data-column-resize='off']";

/** The header cell whose right border is under the pointer, if any. */
const edgeCell = (target: EventTarget | null, x: number) => {
  if (!(target instanceof Element)) return null;
  const th = target.closest("th");
  const table = th?.closest("table");
  if (!th || !table || table.closest(OPT_OUT)) return null;
  // Only the last header row decides widths (grouped headers sit above it).
  const rows = table.tHead?.rows;
  if (!rows?.length || th.parentElement !== rows[rows.length - 1]) return null;
  if (th.colSpan > 1) return null;
  // With grouped headers the last row may not cover every column — skip those.
  const span = Array.from(rows[rows.length - 1].cells).reduce((n, c) => n + c.colSpan, 0);
  const bodyCells = table.tBodies[0]?.rows[0]?.cells.length ?? span;
  if (span < bodyCells) return null;
  const rect = th.getBoundingClientRect();
  return rect.right - x <= EDGE && rect.right - x >= -2 ? { th, table } : null;
};

/** Width the auto-sized last column keeps at least. */
const LAST_MIN = 96;

const widthOf = (c: HTMLTableCellElement) => parseFloat(c.style.width) || c.getBoundingClientRect().width;

/**
 * Keep the table at least as wide as its container (width 100%), but grow
 * it — with a horizontal scroll — when the fixed columns need more room.
 */
const fit = (table: HTMLTableElement, cells: HTMLTableCellElement[]) => {
  const last = cells[cells.length - 1];
  const fixed = cells.reduce((sum, c) => sum + (c.style.width ? widthOf(c) : 0), 0);
  const rest = last.style.width ? 0 : LAST_MIN;
  table.style.width = "100%";
  table.style.minWidth = `${fixed + rest}px`;
};

/**
 * Switch the table to a fixed layout without jumping: every column keeps its
 * current width except the last, which takes whatever space is left — so
 * narrowing a column never leaves an empty gap on the right.
 */
const freeze = (table: HTMLTableElement, cells: HTMLTableCellElement[]) => {
  if (table.dataset.columnsFrozen) return;
  const widths = cells.map((c) => c.getBoundingClientRect().width);
  cells.forEach((c, i) => {
    if (i < cells.length - 1) c.style.width = `${widths[i]}px`;
    // Override class minimums (e.g. min-w-80) so columns can be narrowed.
    c.style.minWidth = `${MIN_WIDTH}px`;
    // Long header text is cut with "…" instead of spilling into the next column.
    c.style.overflow = "hidden";
    c.style.textOverflow = "ellipsis";
  });
  table.style.tableLayout = "fixed";
  table.dataset.columnsFrozen = "true";
  fit(table, cells);
};

const unfreeze = (table: HTMLTableElement, cells: HTMLTableCellElement[]) => {
  cells.forEach((c) => {
    c.style.width = "";
    c.style.minWidth = "";
    c.style.overflow = "";
    c.style.textOverflow = "";
  });
  table.style.tableLayout = "";
  table.style.width = "";
  table.style.minWidth = "";
  delete table.dataset.columnsFrozen;
};

/**
 * Drag-to-resize for every table under the admin layout: hover a column
 * header's right border (cursor turns ↔), drag to resize, double-click the
 * border to restore the table's automatic widths. Mounted once — no
 * per-table markup needed. Widths last until the page is reloaded.
 */
export default function TableColumnResizer() {
  useEffect(() => {
    let hovered: HTMLElement | null = null;
    let dragging = false;
    let suppressClick = false;

    const setHover = (th: HTMLElement | null) => {
      if (hovered === th) return;
      if (hovered) hovered.style.cursor = "";
      hovered = th;
      if (th) th.style.cursor = "col-resize";
    };

    const onMove = (e: PointerEvent) => {
      if (dragging) return;
      setHover(edgeCell(e.target, e.clientX)?.th ?? null);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const hit = edgeCell(e.target, e.clientX);
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();

      const { th, table } = hit;
      const row = th.parentElement as HTMLTableRowElement;
      const cells = Array.from(row.cells);
      freeze(table, cells);

      const startX = e.clientX;
      const startW = th.getBoundingClientRect().width;
      dragging = true;
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      const move = (ev: PointerEvent) => {
        const width = Math.max(MIN_WIDTH, startW + ev.clientX - startX);
        th.style.width = `${width}px`;
        fit(table, cells);
      };
      const up = (ev: PointerEvent) => {
        dragging = false;
        // A drag must not also count as a click on the header (sorting).
        suppressClick = Math.abs(ev.clientX - startX) > 2;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    };

    const onClick = (e: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    };

    const onDoubleClick = (e: MouseEvent) => {
      const hit = edgeCell(e.target, e.clientX);
      if (!hit) return;
      e.preventDefault();
      const row = hit.th.parentElement as HTMLTableRowElement;
      unfreeze(hit.table, Array.from(row.cells));
    };

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("dblclick", onDoubleClick, true);
    return () => {
      setHover(null);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("dblclick", onDoubleClick, true);
    };
  }, []);

  return null;
}
