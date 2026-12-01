"use client";

import { CanvasShapeKind, ICanvasElement } from "@/src/types/styleWorkspace";
import { CSSProperties } from "react";
import { OPEN_SHAPES, shapePath } from "./utils/canvasShapes";

const textStyle = (el: ICanvasElement): CSSProperties => ({
  width: "100%",
  height: "100%",
  padding: el.kind === "callout" ? "6px 8px" : 2,
  fontFamily: el.fontFamily,
  fontSize: el.fontSize,
  fontWeight: el.bold ? 700 : 400,
  fontStyle: el.italic ? "italic" : "normal",
  textDecoration: [el.underline && "underline", el.strike && "line-through"].filter(Boolean).join(" ") || "none",
  textAlign: el.textAlign,
  color: el.color,
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
  lineHeight: 1.3,
  overflow: "hidden",
  boxSizing: "border-box",
});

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
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      }
      case "image":
        return (
          <image
            href={el.src}
            width={w}
            height={h}
            preserveAspectRatio="xMidYMid meet"
          />
        );
      case "text":
        return null;
      default: {
        const kind = el.kind as CanvasShapeKind;
        const open = OPEN_SHAPES.includes(kind);
        return (
          <path
            d={shapePath(kind, w, h)}
            fill={open || el.fill === "none" ? "transparent" : el.fill}
            stroke={stroke}
            strokeWidth={open ? Math.max(el.strokeWidth, 3) : el.strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        );
      }
    }
  })();

  const hasText = el.kind === "text" || el.kind === "callout";
  const textH = el.kind === "callout" ? h * 0.75 : h;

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
      {el.kind === "text" && el.fill !== "none" && (
        <rect width={w} height={h} fill={el.fill} />
      )}
      {body}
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
              style={{ ...textStyle(el), resize: "none", outline: "2px solid #0284C7", background: "rgba(255,255,255,0.9)" }}
            />
          ) : (
            <div style={textStyle(el)}>{el.text}</div>
          )}
        </foreignObject>
      )}
    </g>
  );
}
