"use client";

import { CanvasShapeKind, ICanvasElement } from "@/src/types/styleWorkspace";
import { CSSProperties } from "react";
import { OPEN_SHAPES, shapePath } from "./utils/canvasShapes";
import { FULL_CROP } from "./utils/imageCrop";
import { dashArray, lineStyle, textLines, textStyle } from "./utils/textLayout";

const JUSTIFY = { top: "flex-start", middle: "center", bottom: "flex-end" };

const FIT = {
  contain: "xMidYMid meet",
  cover: "xMidYMid slice",
  fill: "none",
};

/** Picture with its crop, inside a w × h box. */
export function CanvasImage({ el }: { el: ICanvasElement }) {
  const c = el.crop ?? FULL_CROP;
  const w = el.w / c.w;
  const h = el.h / c.h;
  return (
    <svg width={el.w} height={el.h} overflow="hidden">
      <image
        href={el.src}
        x={-c.x * w}
        y={-c.y * h}
        width={w}
        height={h}
        preserveAspectRatio={FIT[el.fit ?? "contain"]}
      />
    </svg>
  );
}

/** Static SVG rendering of one element inside its own translated group. */
export default function CanvasElementView({
  el,
  editing = false,
  onTextChange,
  onTextDone,
}: {
  el: ICanvasElement;
  editing?: boolean;
  onTextChange?: (text: string) => void;
  onTextDone?: () => void;
}) {
  const { w, h } = el;
  const stroke = el.stroke === "none" ? "transparent" : el.stroke;
  const transform = `translate(${el.x} ${el.y}) rotate(${el.rotation} ${w / 2} ${h / 2})`;
  const dash = dashArray(el.dash, el.strokeWidth);
  // Mirrors the drawing only: text stays readable.
  const flip =
    el.flipH || el.flipV
      ? `translate(${el.flipH ? w : 0} ${el.flipV ? h : 0}) scale(${el.flipH ? -1 : 1} ${el.flipV ? -1 : 1})`
      : undefined;

  const box = (fill: string) => (
    <rect
      width={w}
      height={h}
      fill={fill}
      stroke={stroke}
      strokeWidth={el.strokeWidth}
      strokeDasharray={dash}
      strokeLinecap="round"
    />
  );

  const body = (() => {
    switch (el.kind) {
      case "line":
      case "arrow": {
        const [y1, y2] = el.flipY ? [h, 0] : [0, h];
        return (
          <line
            x1={0}
            y1={y1}
            x2={w}
            y2={y2}
            stroke={stroke}
            strokeWidth={el.strokeWidth}
            strokeDasharray={dash}
            strokeLinecap="round"
            markerEnd={el.kind === "arrow" ? `url(#arrow-${el.id})` : undefined}
          />
        );
      }
      case "pen": {
        const pts = el.points ?? [];
        let d = "";
        for (let i = 0; i < pts.length; i += 2) d += `${i ? "L" : "M"}${pts[i] * w} ${pts[i + 1] * h} `;
        return (
          <path
            d={d}
            fill="none"
            stroke={stroke}
            strokeWidth={el.strokeWidth}
            strokeDasharray={dash}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      }
      case "image":
        return (
          <>
            {el.fill !== "none" && <rect width={w} height={h} fill={el.fill} />}
            <CanvasImage el={el} />
            {el.stroke !== "none" && box("none")}
          </>
        );
      case "text":
        return el.fill !== "none" || el.stroke !== "none"
          ? box(el.fill === "none" ? "transparent" : el.fill)
          : null;
      default: {
        const kind = el.kind as CanvasShapeKind;
        const open = OPEN_SHAPES.includes(kind);
        return (
          <path
            d={shapePath(kind, w, h)}
            fill={open || el.fill === "none" ? "transparent" : el.fill}
            stroke={stroke}
            strokeWidth={open ? Math.max(el.strokeWidth, 3) : el.strokeWidth}
            strokeDasharray={dash}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        );
      }
    }
  })();

  const hasText = el.kind === "text" || el.kind === "callout";
  const textH = el.kind === "callout" ? h * 0.75 : h;
  const outer: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    justifyContent: JUSTIFY[el.verticalAlign ?? "top"],
    width: "100%",
    height: "100%",
    overflow: "hidden",
  };

  return (
    <g transform={transform}>
      {el.kind === "arrow" && (
        <defs>
          <marker
            id={`arrow-${el.id}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" fill={stroke} />
          </marker>
        </defs>
      )}
      {flip ? <g transform={flip}>{body}</g> : body}
      {hasText && (
        <foreignObject width={Math.max(w, 1)} height={Math.max(textH, 1)}>
          {editing ? (
            <textarea
              autoFocus
              defaultValue={el.text}
              onChange={(e) => onTextChange?.(e.target.value)}
              onBlur={onTextDone}
              onPointerDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Escape") e.currentTarget.blur();
              }}
              style={{ ...textStyle(el), height: "100%", resize: "none", outline: "2px solid #0284C7", background: "rgba(255,255,255,0.9)" }}
            />
          ) : (
            <div style={outer}>
              <div style={textStyle(el)}>
                {textLines(el).map((line, i) => (
                  <div key={i} style={lineStyle(el)}>
                    {line.marker && <span>{line.marker}</span>}
                    <span>{line.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </foreignObject>
      )}
    </g>
  );
}
