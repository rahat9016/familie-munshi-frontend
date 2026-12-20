"use client";

import { CanvasElementKind, ICanvasElement, ICanvasPage } from "@/src/types/styleWorkspace";
import { PointerEvent, useRef, useState } from "react";
import CanvasElementView from "./CanvasElementView";
import CanvasCropOverlay from "./CanvasCropOverlay";
import CanvasSelection, { RESIZE_HANDLES, rotateSide } from "./CanvasSelection";
import { CanvasHeader, CanvasPageProps } from "./types";
import { HEADER_H, makeElement } from "./utils/canvasDoc";
import {
  FramePoint,
  MIN_SIZE as MIN,
  angleTo,
  centerOf,
  framePosition,
  isLine,
  resizeElement,
  snapAngle,
  visualBox,
} from "./utils/geometry";
import { keepsRatio } from "./utils/imageCrop";
import { safeLink } from "./utils/textLayout";

type Gesture =
  | { type: "move"; sx: number; sy: number; origin: Record<string, { x: number; y: number }> }
  | { type: "resize"; handle: FramePoint; el: ICanvasElement; grab: { x: number; y: number } }
  | { type: "rotate"; el: ICanvasElement; from: number }
  | { type: "draw"; id: string; sx: number; sy: number; kind: CanvasElementKind }
  | { type: "pen"; id: string; pts: number[] }
  /** Drag on empty space: select everything inside the box (`base` = kept selection). */
  | { type: "band"; sx: number; sy: number; base: string[] }
  /** Right button on an element: the menu opens on release. */
  | { type: "menu" };

type Box = { x: number; y: number; w: number; h: number };

const inside = (a: Box, b: Box) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;

const rotated = (el: ICanvasElement) => {
  const c = centerOf(el);
  return `rotate(${el.rotation} ${c.x} ${c.y})`;
};

/** Band across the top of every page. */
export function CanvasPageHeader({ paper, header }: { paper: { w: number; h: number }; header: CanvasHeader }) {
  const text = { y: 17, fontSize: 10, fontWeight: 700, fill: "#1F2A44", fontFamily: "Arial" };
  return (
    <>
      <rect width={paper.w} height={HEADER_H} fill="#E2E8F0" />
      <text x={10} {...text}>
        {header.left}
      </text>
      <text x={paper.w / 2} {...text} textAnchor="middle">
        {header.center}
      </text>
      <text x={paper.w - 10} {...text} textAnchor="end">
        {header.right}
      </text>
    </>
  );
}

/** One editable page: SVG with header band, elements, selection handles. */
export default function CanvasPage({
  page,
  paper,
  zoom,
  tool,
  shapeKind,
  drawStyle,
  header,
  readOnly,
  selectedIds,
  editingId,
  croppingId,
  onCrop,
  onSelect,
  onEditText,
  onToolDone,
  updateElements,
  commit,
  onDropImage,
  onDropFiles,
  onContextMenu,
}: CanvasPageProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [turning, setTurning] = useState<{ side?: FramePoint }>();
  const [band, setBand] = useState<Box | null>(null);
  const unit = 100 / zoom;

  const pt = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current!;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const patch = (id: string, p: Partial<ICanvasElement>) =>
    updateElements((els) => els.map((el) => (el.id === id ? { ...el, ...p } : el)), "preview");

  /** Shift, Ctrl or Cmd adds to / removes from the selection. */
  const startBand = (p: { x: number; y: number }, keep: boolean) => {
    if (!keep) onSelect([]);
    gesture.current = { type: "band", sx: p.x, sy: p.y, base: keep ? selectedIds : [] };
  };

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    // Left button edits; right button selects and opens the menu.
    if ((e.button !== 0 && e.button !== 2) || editingId || readOnly) return;
    const target = e.target as Element;
    const handle = target.closest("[data-handle]")?.getAttribute("data-handle");
    const elId = target.closest("[data-el]")?.getAttribute("data-el") ?? null;
    const p = pt(e);
    const toggle = e.shiftKey || e.ctrlKey || e.metaKey;
    svgRef.current?.setPointerCapture(e.pointerId);

    if (e.button === 2) {
      // A right-click inside the selection keeps it, so the menu acts on all of it.
      if (!elId) startBand(p, toggle);
      else {
        if (!selectedIds.includes(elId)) onSelect(toggle ? [...selectedIds, elId] : [elId]);
        gesture.current = { type: "menu" };
      }
      return;
    }

    const only = selectedIds.length === 1 ? page.elements.find((x) => x.id === selectedIds[0]) : undefined;
    if (only && target.closest("[data-rotate]")) {
      gesture.current = { type: "rotate", el: only, from: angleTo(centerOf(only), p) };
      setTurning({ side: rotateSide(only, paper, zoom) });
      return;
    }
    if (only && handle) {
      const point = RESIZE_HANDLES[handle];
      const at = framePosition(only, point);
      gesture.current = { type: "resize", handle: point, el: only, grab: { x: p.x - at.x, y: p.y - at.y } };
      return;
    }

    if (tool === "select") {
      if (!elId) {
        startBand(p, toggle);
        return;
      }
      const ids = toggle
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
    if (!g || g.type === "menu") return;
    const p = pt(e);

    if (g.type === "band") {
      const box = { x: Math.min(g.sx, p.x), y: Math.min(g.sy, p.y), w: Math.abs(p.x - g.sx), h: Math.abs(p.y - g.sy) };
      setBand(box);
      const hits = page.elements.filter((el) => inside(visualBox(el), box)).map((el) => el.id);
      onSelect([...new Set([...g.base, ...hits])]);
    } else if (g.type === "move") {
      const dx = p.x - g.sx;
      const dy = p.y - g.sy;
      updateElements(
        (els) => els.map((el) => (g.origin[el.id] ? { ...el, x: g.origin[el.id].x + dx, y: g.origin[el.id].y + dy } : el)),
        "preview"
      );
    } else if (g.type === "resize") {
      // Pictures grow evenly, so no empty space opens up beside them.
      const keepRatio = keepsRatio(g.el) || (e.shiftKey && !isLine(g.el));
      patch(g.el.id, resizeElement(g.el, g.handle, { x: p.x - g.grab.x, y: p.y - g.grab.y }, keepRatio));
    } else if (g.type === "rotate") {
      const by = angleTo(centerOf(g.el), p) - g.from;
      patch(g.el.id, { rotation: snapAngle(g.el.rotation + by, e.shiftKey) });
    } else if (g.type === "draw") {
      const dx = p.x - g.sx;
      const dy = p.y - g.sy;
      const line = g.kind === "line" || g.kind === "arrow";
      patch(g.id, {
        x: Math.min(g.sx, p.x),
        y: Math.min(g.sy, p.y),
        w: Math.abs(dx),
        h: Math.abs(dy),
        ...(line ? { flipY: dx >= 0 !== dy >= 0, rotation: dx < 0 ? 180 : 0 } : {}),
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

  const onPointerUp = (e: PointerEvent<SVGSVGElement>) => {
    const g = gesture.current;
    gesture.current = null;
    setTurning(undefined);
    setBand(null);
    if (!g) return;
    if (e.button === 2 && e.type === "pointerup") onContextMenu({ x: e.clientX, y: e.clientY });
    if (g.type === "band" || g.type === "menu") return;
    if (g.type === "draw") {
      // A plain click drops a default-sized shape.
      updateElements(
        (els) =>
          els.map((el) => {
            if (el.id !== g.id) return el;
            if (isLine(el) && el.w + el.h < MIN) return { ...el, w: 120, h: 0 };
            if (!isLine(el) && (el.w < MIN || el.h < MIN)) return { ...el, w: Math.max(el.w, 90), h: Math.max(el.h, 70) };
            return el;
          }),
        "preview"
      );
    }
    commit();
    if (g.type === "draw" || g.type === "pen") onToolDone();
  };

  const cropping = readOnly ? undefined : page.elements.find((e) => e.id === croppingId);

  return (
    <svg
      ref={svgRef}
      width={(paper.w * zoom) / 100}
      height={(paper.h * zoom) / 100}
      viewBox={`0 0 ${paper.w} ${paper.h}`}
      className={readOnly ? "bg-white" : tool === "select" ? "touch-none select-none bg-white" : "touch-none select-none bg-white cursor-crosshair"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      // Our own menu opens on release instead (see onPointerUp).
      onContextMenu={(e) => {
        if (!readOnly) e.preventDefault();
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (readOnly) return;
        const p = pt(e);
        const src = e.dataTransfer.getData("text/canvas-image");
        if (src) onDropImage(src, p.x, p.y);
        else if (e.dataTransfer.files.length) onDropFiles(e.dataTransfer.files, p.x, p.y);
      }}
      onDoubleClick={(e) => {
        if (readOnly || tool !== "select") return;
        // Pointer capture can retarget the event to the svg, so hit-test.
        const id = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-el]")?.getAttribute("data-el");
        const el = page.elements.find((x) => x.id === id);
        if (el?.kind === "text" || el?.kind === "callout") onEditText(el.id);
        if (el?.kind === "image") onCrop(el.id);
      }}
    >
      <CanvasPageHeader paper={paper} header={header} />

      {page.elements.map((el) => (
        <g
          key={el.id}
          data-el={el.id}
          visibility={el.id === croppingId ? "hidden" : undefined}
          className={readOnly ? (el.link ? "cursor-pointer" : undefined) : tool === "select" ? "cursor-move" : undefined}
          onClick={() => {
            const url = readOnly && el.link ? safeLink(el.link) : "";
            if (url) window.open(url, "_blank", "noopener");
          }}
        >
          {/* Wide transparent hit area for thin lines. */}
          {(el.kind === "line" || el.kind === "arrow" || el.kind === "pen") && (
            <rect x={el.x - 4} y={el.y - 4} width={el.w + 8} height={el.h + 8} fill="transparent" transform={rotated(el)} />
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
            <rect x={el.x} y={el.y} width={el.w} height={el.h} fill="transparent" transform={rotated(el)} />
          )}
        </g>
      ))}

      {page.elements
        .filter((el) => !readOnly && !croppingId && selectedIds.includes(el.id))
        .map((el) => (
          <CanvasSelection
            key={`sel-${el.id}`}
            el={el}
            paper={paper}
            zoom={zoom}
            handles={selectedIds.length === 1 && tool === "select" && !editingId}
            turning={turning}
          />
        ))}

      {band && (
        <rect
          x={band.x}
          y={band.y}
          width={band.w}
          height={band.h}
          fill="rgba(14, 165, 233, 0.08)"
          stroke="#0EA5E9"
          strokeWidth={unit}
          strokeDasharray={`${4 * unit} ${3 * unit}`}
          pointerEvents="none"
        />
      )}

      {cropping && (
        <CanvasCropOverlay
          key={cropping.id}
          el={cropping}
          zoom={zoom}
          onDone={(change) => {
            if (change) updateElements((els) => els.map((x) => (x.id === cropping.id ? { ...x, ...change } : x)), "set");
            onCrop(null);
          }}
        />
      )}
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
