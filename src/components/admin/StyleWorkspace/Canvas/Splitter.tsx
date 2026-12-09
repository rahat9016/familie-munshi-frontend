"use client";

import { useRef } from "react";

/** Vertical three-dot bar dragged left / right to resize the panes beside it. */
export default function Splitter({
  label,
  onDrag,
  onEnd,
}: {
  label: string;
  onDrag: (dx: number) => void;
  onEnd: () => void;
}) {
  const last = useRef<number | null>(null);
  const stop = () => {
    if (last.current === null) return;
    last.current = null;
    onEnd();
  };
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      title={label}
      tabIndex={0}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (last.current === null) return;
        onDrag(e.clientX - last.current);
        last.current = e.clientX;
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.stopPropagation();
        e.preventDefault();
        onDrag(e.key === "ArrowLeft" ? -10 : 10);
      }}
      onBlur={onEnd}
      className="flex w-2 shrink-0 cursor-col-resize touch-none flex-col items-center justify-center gap-1 border-x border-light-dark bg-light hover:bg-sky-100"
    >
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-1 rounded-full bg-secondary-gary" />
      ))}
    </div>
  );
}
