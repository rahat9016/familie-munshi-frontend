"use client";

import { PointerEvent } from "react";
import {
  MilestoneWidthColumn,
  useMilestoneColumnWidths,
} from "../../../hooks/useMilestoneColumnWidths";
import { MILESTONE_ROW_GRID } from "../utils/milestoneFormData";

/** Drag handle on a header's right border; double-click = default width. */
function ResizeHandle({ column, label }: { column: MilestoneWidthColumn; label: string }) {
  const { widths, setWidth, reset } = useMilestoneColumnWidths();

  const start = (e: PointerEvent<HTMLSpanElement>) => {
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const x0 = e.clientX;
    const w0 = widths[column];
    const move = (ev: globalThis.PointerEvent) => setWidth(column, w0 + ev.clientX - x0);
    const stop = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", stop);
      handle.removeEventListener("pointercancel", stop);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  };

  return (
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${label} column`}
      aria-valuenow={widths[column]}
      tabIndex={0}
      title="Drag to resize · double-click to reset"
      onPointerDown={start}
      onDoubleClick={() => reset(column)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setWidth(column, widths[column] - 8);
        if (e.key === "ArrowRight") setWidth(column, widths[column] + 8);
      }}
      className="absolute top-0 -right-1.5 z-10 flex h-full w-3 cursor-col-resize touch-none justify-center outline-none after:h-full after:w-px after:bg-light-dark hover:after:w-0.5 hover:after:bg-primary focus-visible:after:w-0.5 focus-visible:after:bg-primary"
    />
  );
}

/** Milestone · Date · Duration header with adjustable Date / Duration widths. */
export default function MilestoneHeaderRow() {
  return (
    <div
      className={`${MILESTONE_ROW_GRID} border-b border-light-dark py-2 text-xs font-medium uppercase tracking-wide text-secondary-gary`}
    >
      <span>Milestone</span>
      <span className="relative">
        Date
        <ResizeHandle column="date" label="Date" />
      </span>
      <span className="relative text-right">
        Duration
        <ResizeHandle column="duration" label="Duration" />
      </span>
    </div>
  );
}
