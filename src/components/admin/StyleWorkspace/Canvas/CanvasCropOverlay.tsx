"use client";

import { ICanvasCrop, ICanvasElement } from "@/src/types/styleWorkspace";
import { PointerEvent, useEffect, useRef, useState } from "react";
import { CanvasImage } from "./CanvasElementView";
import { cropPatch, fullBox, visualCrop } from "./utils/imageCrop";

interface CanvasCropOverlayProps {
  el: ICanvasElement;
  zoom: number;
  /** null = cancelled. */
  onDone: (patch: Partial<ICanvasElement> | null) => void;
}

type Handle = "move" | "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";

const MIN = 0.05;
const HANDLES: { key: Handle; fx: number; fy: number; cursor: string }[] = [
  { key: "nw", fx: 0, fy: 0, cursor: "nwse-resize" },
  { key: "n", fx: 0.5, fy: 0, cursor: "ns-resize" },
  { key: "ne", fx: 1, fy: 0, cursor: "nesw-resize" },
  { key: "e", fx: 1, fy: 0.5, cursor: "ew-resize" },
  { key: "se", fx: 1, fy: 1, cursor: "nwse-resize" },
  { key: "s", fx: 0.5, fy: 1, cursor: "ns-resize" },
  { key: "sw", fx: 0, fy: 1, cursor: "nesw-resize" },
  { key: "w", fx: 0, fy: 0.5, cursor: "ew-resize" },
];

const resizeRect = (handle: Handle, r: ICanvasCrop, dx: number, dy: number): ICanvasCrop => {
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  if (handle === "move")
    return { ...r, x: clamp(r.x + dx, 0, 1 - r.w), y: clamp(r.y + dy, 0, 1 - r.h) };
  let left = r.x;
  let top = r.y;
  let right = r.x + r.w;
  let bottom = r.y + r.h;
  if (handle.includes("w")) left = clamp(left + dx, 0, right - MIN);
  if (handle.includes("e")) right = clamp(right + dx, left + MIN, 1);
  if (handle.includes("n")) top = clamp(top + dy, 0, bottom - MIN);
  if (handle.includes("s")) bottom = clamp(bottom + dy, top + MIN, 1);
  return { x: left, y: top, w: right - left, h: bottom - top };
};

/**
 * Crop mode (double-click an image): drag the lines, then Enter or click
 * outside to apply, Esc to cancel.
 */
export default function CanvasCropOverlay({ el, zoom, onDone }: CanvasCropOverlayProps) {
  const [rect, setRect] = useState<ICanvasCrop>(() => visualCrop(el));
  const groupRef = useRef<SVGGElement>(null);
  const drag = useRef<{ handle: Handle; x: number; y: number; start: ICanvasCrop } | null>(null);

  const full = fullBox(el);
  const px = full.x + rect.x * full.w;
  const py = full.y + rect.y * full.h;
  const pw = rect.w * full.w;
  const ph = rect.h * full.h;
  const unit = 100 / zoom;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== "Escape") return;
      // Ahead of the canvas shortcuts (Esc there clears the selection).
      e.preventDefault();
      e.stopImmediatePropagation();
      onDone(e.key === "Enter" ? cropPatch(el, rect) : null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [el, rect, onDone]);

  // Page units inside the (rotated) group.
  const local = (e: PointerEvent) => {
    const ctm = groupRef.current?.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
  };

  const start = (handle: Handle) => (e: PointerEvent<SVGElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = local(e);
    drag.current = { handle, x: p.x, y: p.y, start: rect };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    e.stopPropagation();
    const p = local(e);
    setRect(resizeRect(d.handle, d.start, (p.x - d.x) / full.w, (p.y - d.y) / full.h));
  };
  const end = () => {
    drag.current = null;
  };

  // The whole picture, uncropped (mirrored like the element).
  const whole: ICanvasElement = { ...el, ...full, crop: undefined };
  const flip = `translate(${el.flipH ? full.w : 0} ${el.flipV ? full.h : 0}) scale(${el.flipH ? -1 : 1} ${el.flipV ? -1 : 1})`;

  return (
    <g onDoubleClick={(e) => e.stopPropagation()}>
      <rect
        x={-5000}
        y={-5000}
        width={10000}
        height={10000}
        fill="transparent"
        onPointerDown={(e) => {
          e.stopPropagation();
          onDone(cropPatch(el, rect));
        }}
      />
      <g
        ref={groupRef}
        transform={`rotate(${el.rotation} ${el.x + el.w / 2} ${el.y + el.h / 2})`}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <g transform={`translate(${full.x} ${full.y}) ${flip}`} pointerEvents="none">
          <CanvasImage el={whole} />
        </g>
        {/* Dim everything outside the crop. */}
        <path
          d={`M${full.x} ${full.y}h${full.w}v${full.h}h${-full.w}z M${px} ${py}v${ph}h${pw}v${-ph}z`}
          fill="rgba(15,23,42,0.55)"
          fillRule="evenodd"
          pointerEvents="none"
        />
        <rect
          x={px}
          y={py}
          width={pw}
          height={ph}
          fill="transparent"
          stroke="#FFFFFF"
          strokeWidth={1.5 * unit}
          style={{ cursor: "move" }}
          onPointerDown={start("move")}
        />
        <path
          d={[1 / 3, 2 / 3].map((f) => `M${px + pw * f} ${py}v${ph} M${px} ${py + ph * f}h${pw}`).join(" ")}
          stroke="#FFFFFF"
          strokeOpacity={0.6}
          strokeWidth={0.75 * unit}
          pointerEvents="none"
        />
        {HANDLES.map(({ key, fx, fy, cursor }) => {
          const size = 9 * unit;
          return (
            <rect
              key={key}
              x={px + pw * fx - size / 2}
              y={py + ph * fy - size / 2}
              width={size}
              height={size}
              fill="#FFFFFF"
              stroke="#0284C7"
              strokeWidth={1.5 * unit}
              style={{ cursor }}
              onPointerDown={start(key)}
            />
          );
        })}
      </g>
    </g>
  );
}
