"use client";

import { CanvasElementKind, ICanvasElement, ICanvasPage } from "@/src/types/styleWorkspace";
import { PointerEvent, useRef } from "react";
import CanvasElementView from "./CanvasElementView";
import { CanvasPageProps } from "./types";
import { HEADER_H, makeElement } from "./utils/canvasDoc";

type Corner = "nw" | "ne" | "sw" | "se";

type Gesture =
  | { type: "move"; sx: number; sy: number; origin: Record<string, { x: number; y: number }> }
  | { type: "resize"; corner: Corner; id: string; box: { x: number; y: number; w: number; h: number } }
  | { type: "draw"; id: string; sx: number; sy: number; kind: CanvasElementKind }
  | { type: "pen"; id: string; pts: number[] };

const MIN = 6;

/** One editable page: SVG with header band, elements, selection handles. */
export default function CanvasPage({
  page,
  paper,
  zoom,
  tool,
  shapeKind,
  drawStyle,
  header,
  selectedIds,
  editingId,
  onSelect,
  onEditText,
  onToolDone,
  updateElements,
  commit,
  onDropImage,
}: CanvasPageProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gesture = useRef<Gesture | null>(null);

  const pt = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current!;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const patch = (id: string, p: Partial<ICanvasElement>) =>
    updateElements((els) => els.map((el) => (el.id === id ? { ...el, ...p } : el)), "preview");

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 || editingId) return;
    const target = e.target as Element;
    const handle = target.closest("[data-handle]")?.getAttribute("data-handle") as Corner | null;
    const elId = target.closest("[data-el]")?.getAttribute("data-el") ?? null;
    const p = pt(e);
    svgRef.current?.setPointerCapture(e.pointerId);

    if (handle && selectedIds.length === 1) {
      const el = page.elements.find((x) => x.id === selectedIds[0]);
      if (el) gesture.current = { type: "resize", corner: handle, id: el.id, box: { x: el.x, y: el.y, w: el.w, h: el.h } };
      return;
    }

    if (tool === "select") {
      if (!elId) {
        onSelect([]);
        return;
      }
      const ids = e.shiftKey
        ? selectedIds.includes(elId)
          ? selectedIds.filter((i) => i !== elId)
          : [...selectedIds, elId]
        : selectedIds.includes(elId)
          ? selectedIds
          : [elId];
      onSelect(ids);
      const origin = Object.fromEntries(
        page.elements.filter((x) => ids.includes(x.id)).map((x) => [x.id, { x: x.x, y: x.y }])
      );
      gesture.current = { type: "move", sx: p.x, sy: p.y, origin };
      return;
    }

    if (tool === "text") {
      const el = makeElement("text", { x: p.x, y: p.y, w: 200, h: 44 }, { ...drawStyle, stroke: "none", fill: "none" });
      updateElements((els) => [...els, el], "set");
      onSelect([el.id]);
      onEditText(el.id);
      onToolDone();
      return;
    }

    const kind: CanvasElementKind =
      tool === "shape" ? shapeKind : tool === "pen" ? "pen" : (tool as CanvasElementKind);
    const el = makeElement(kind, { x: p.x, y: p.y, w: 0, h: 0 }, {
      stroke: drawStyle.stroke,
      strokeWidth: drawStyle.strokeWidth,
      fill: kind === "callout" ? "#FFFFFF" : drawStyle.fill,
      ...(kind === "pen" ? { points: [0, 0] } : {}),
    });
    updateElements((els) => [...els, el], "preview");
    onSelect([el.id]);
    gesture.current =
      tool === "pen"
        ? { type: "pen", id: el.id, pts: [p.x, p.y] }
        : { type: "draw", id: el.id, sx: p.x, sy: p.y, kind };
  };

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const g = gesture.current;
    if (!g) return;
    const p = pt(e);

    if (g.type === "move") {
      const dx = p.x - g.sx;
      const dy = p.y - g.sy;
      updateElements(
        (els) => els.map((el) => (g.origin[el.id] ? { ...el, x: g.origin[el.id].x + dx, y: g.origin[el.id].y + dy } : el)),
        "preview"
      );
    } else if (g.type === "resize") {
      const { box, corner } = g;
      const fx = corner.includes("w") ? box.x + box.w : box.x;
      const fy = corner.includes("n") ? box.y + box.h : box.y;
      patch(g.id, {
        x: Math.min(fx, p.x),
        y: Math.min(fy, p.y),
        w: Math.max(MIN, Math.abs(p.x - fx)),
        h: Math.max(MIN, Math.abs(p.y - fy)),
      });
    } else if (g.type === "draw") {
      const dx = p.x - g.sx;
      const dy = p.y - g.sy;
      const isLine = g.kind === "line" || g.kind === "arrow";
      patch(g.id, {
        x: Math.min(g.sx, p.x),
        y: Math.min(g.sy, p.y),
        w: Math.abs(dx),
        h: Math.abs(dy),
        ...(isLine ? { flipY: dx >= 0 !== dy >= 0, rotation: dx < 0 ? 180 : 0 } : {}),
      });
    } else {
      g.pts.push(p.x, p.y);
      const xs = g.pts.filter((_, i) => i % 2 === 0);
      const ys = g.pts.filter((_, i) => i % 2 === 1);
      const x = Math.min(...xs);
      const y = Math.min(...ys);
      const w = Math.max(1, Math.max(...xs) - x);
      const h = Math.max(1, Math.max(...ys) - y);
      patch(g.id, {
        x,
        y,
        w,
        h,
        points: g.pts.map((v, i) => (i % 2 === 0 ? (v - x) / w : (v - y) / h)),
      });
    }
  };

  const onPointerUp = () => {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    if (g.type === "draw") {
      // A plain click drops a default-sized shape.
      updateElements(
        (els) =>
          els.map((el) => {
            if (el.id !== g.id) return el;
            const isLine = el.kind === "line" || el.kind === "arrow";
            if (isLine && el.w + el.h < MIN) return { ...el, w: 120, h: 0 };
            if (!isLine && (el.w < MIN || el.h < MIN)) return { ...el, w: Math.max(el.w, 90), h: Math.max(el.h, 70) };
            return el;
          }),
        "preview"
      );
    }
    commit();
    if (g.type === "draw" || g.type === "pen") onToolDone();
  };

  const single = selectedIds.length === 1 ? page.elements.find((e) => e.id === selectedIds[0]) : undefined;
  const handleSize = 8 / (zoom / 100);

  return (
    <svg
      ref={svgRef}
      width={(paper.w * zoom) / 100}
      height={(paper.h * zoom) / 100}
      viewBox={`0 0 ${paper.w} ${paper.h}`}
      className={tool === "select" ? "touch-none select-none bg-white" : "touch-none select-none bg-white cursor-crosshair"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const src = e.dataTransfer.getData("text/canvas-image");
        if (src) {
          const p = pt(e);
          onDropImage(src, p.x, p.y);
        }
      }}
    >
      <rect width={paper.w} height={HEADER_H} fill="#E2E8F0" />
      <text x={10} y={17} fontSize={10} fontWeight={700} fill="#1F2A44" fontFamily="Arial">
        {header.left}
      </text>
      <text x={paper.w / 2} y={17} fontSize={10} fontWeight={700} fill="#1F2A44" fontFamily="Arial" textAnchor="middle">
        {header.center}
      </text>
      <text x={paper.w - 10} y={17} fontSize={10} fontWeight={700} fill="#1F2A44" fontFamily="Arial" textAnchor="end">
        {header.right}
      </text>

      {page.elements.map((el) => (
        <g
          key={el.id}
          data-el={el.id}
          className={tool === "select" ? "cursor-move" : undefined}
          onDoubleClick={() => (el.kind === "text" || el.kind === "callout") && onEditText(el.id)}
        >
          {/* Wide transparent hit area for thin lines. */}
          {(el.kind === "line" || el.kind === "arrow" || el.kind === "pen") && (
            <rect x={el.x - 4} y={el.y - 4} width={el.w + 8} height={el.h + 8} fill="transparent" />
          )}
          <CanvasElementView
            el={el}
            editing={editingId === el.id}
            onTextChange={(text) => updateElements((els) => els.map((x) => (x.id === el.id ? { ...x, text } : x)), "preview")}
            onTextDone={() => {
              commit();
              onEditText(null);
            }}
          />
          {el.kind === "text" && editingId !== el.id && (
            <rect x={el.x} y={el.y} width={el.w} height={el.h} fill="transparent" />
          )}
        </g>
      ))}

      {page.elements
        .filter((el) => selectedIds.includes(el.id))
        .map((el) => (
          <rect
            key={`sel-${el.id}`}
            x={el.x - 3}
            y={el.y - 3}
            width={el.w + 6}
            height={el.h + 6}
            fill="none"
            stroke="#0284C7"
            strokeDasharray="4 3"
            strokeWidth={1 / (zoom / 100)}
            transform={`rotate(${el.rotation} ${el.x + el.w / 2} ${el.y + el.h / 2})`}
            pointerEvents="none"
          />
        ))}

      {single && tool === "select" && !editingId &&
        (["nw", "ne", "sw", "se"] as Corner[]).map((c) => (
          <rect
            key={c}
            data-handle={c}
            x={(c.includes("w") ? single.x : single.x + single.w) - handleSize / 2}
            y={(c.includes("n") ? single.y : single.y + single.h) - handleSize / 2}
            width={handleSize}
            height={handleSize}
            fill="#FFFFFF"
            stroke="#0284C7"
            strokeWidth={1 / (zoom / 100)}
            className={c === "nw" || c === "se" ? "cursor-nwse-resize" : "cursor-nesw-resize"}
          />
        ))}
    </svg>
  );
}

/** Read-only miniature for the pages rail. */
export function CanvasPageThumb({ page, paper }: { page: ICanvasPage; paper: { w: number; h: number } }) {
  return (
    <svg viewBox={`0 0 ${paper.w} ${paper.h}`} className="h-auto w-full bg-white" aria-hidden>
      <rect width={paper.w} height={HEADER_H} fill="#E2E8F0" />
      {page.elements.map((el) => (
        <CanvasElementView key={el.id} el={el} />
      ))}
    </svg>
  );
}
