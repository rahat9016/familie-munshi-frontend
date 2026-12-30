"use client";

import { CopyPlus, MoveDiagonal2, RotateCw, X } from "lucide-react";
import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import { ProductDesigner } from "./hooks/useProductDesigner";
import { DesignElement } from "./types";
import { sizeOf } from "./utils/designElements";
import { textSvg } from "./utils/designImage";

/** One design element, `px` = picture width in pixels. */
export function DesignElementView({ el, px }: { el: DesignElement; px: number }) {
  const { w, h } = sizeOf(el);
  const style = { width: w * px, height: h * px, transform: `scale(${el.flipX ? -1 : 1}, ${el.flipY ? -1 : 1})` };
  if (el.kind === "text") return <div style={style} className="pointer-events-none" dangerouslySetInnerHTML={{ __html: textSvg(el) }} />;
  const [t, r, b, l] = el.crop;
  const clip = `inset(${t}% ${r}% ${b}% ${l}%)`;
  if (el.oneColor)
    return (
      <div
        style={{ ...style, clipPath: clip, background: el.oneColor, maskImage: `url("${el.src}")`, maskSize: "100% 100%", WebkitMaskImage: `url("${el.src}")`, WebkitMaskSize: "100% 100%" }}
        className="pointer-events-none"
      />
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={el.src} alt={el.name} draggable={false} style={{ ...style, clipPath: clip }} className="pointer-events-none select-none" />;
}

type Drag = { mode: "move" | "rotate" | "resize"; id: string; x0: number; y0: number; el: DesignElement; cx: number; cy: number; moved: boolean };

const HANDLE = "absolute flex size-7 items-center justify-center rounded-full border border-gray-300 bg-white shadow-md hover:bg-gray-50";

/**
 * Design layer over the product picture. While designing, elements drag to a new
 * place; a picked one shows ✕ (delete), rotate, duplicate and resize handles.
 * Pictures can be pasted (Ctrl+V) or dropped onto it.
 */
export default function DesignStage({ designer, view, editable }: { designer: ProductDesigner; view: number; editable: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [px, setPx] = useState(0);
  const drag = useRef<Drag | null>(null);
  const { elements, selected } = designer;

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const observer = new ResizeObserver(() => setPx(box.clientWidth));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // Paste a picture or screenshot from the clipboard; Delete removes the picked element.
  useEffect(() => {
    if (!editable) return;
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    const onPaste = (e: ClipboardEvent) => {
      if (typing(e.target)) return;
      const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith("image/"));
      if (!files.length) return;
      e.preventDefault();
      void designer.addFiles(files);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selected && !typing(e.target)) designer.remove(selected.id);
    };
    document.addEventListener("paste", onPaste);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("paste", onPaste);
      document.removeEventListener("keydown", onKey);
    };
  }, [editable, designer, selected]);

  const begin = (e: ReactPointerEvent, mode: Drag["mode"], el: DesignElement) => {
    e.stopPropagation();
    e.preventDefault();
    designer.select(el.id);
    const box = ref.current!.getBoundingClientRect();
    drag.current = { mode, id: el.id, x0: e.clientX, y0: e.clientY, el, cx: box.left + el.x * px, cy: box.top + el.y * px, moved: false };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const move = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || !px) return;
    const merge = d.moved;
    d.moved = true;
    if (d.mode === "move") {
      designer.patch(d.id, { x: d.el.x + (e.clientX - d.x0) / px, y: d.el.y + (e.clientY - d.y0) / px }, merge);
    } else if (d.mode === "rotate") {
      const { w, h } = sizeOf(d.el);
      const corner = (Math.atan2(-h / 2, w / 2) * 180) / Math.PI;
      const angle = (Math.atan2(e.clientY - d.cy, e.clientX - d.cx) * 180) / Math.PI;
      designer.patch(d.id, { rotation: Math.round(((angle - corner + 540) % 360) - 180) }, merge);
    } else {
      const factor = Math.max(0.1, Math.hypot(e.clientX - d.cx, e.clientY - d.cy) / Math.max(1, Math.hypot(d.x0 - d.cx, d.y0 - d.cy)));
      const change = d.el.kind === "image" ? { w: d.el.w * factor, h: d.el.h * factor } : { size: d.el.size * factor };
      designer.patch(d.id, change, merge);
    }
  };

  const end = () => {
    drag.current = null;
  };

  const onDrop = (e: React.DragEvent) => {
    if (!editable) return;
    e.preventDefault();
    const files = [...e.dataTransfer.files];
    if (files.length) return void designer.addFiles(files);
    // A picture dragged from a chat or another page brings its address.
    const html = e.dataTransfer.getData("text/html");
    const url = /<img[^>]+src="([^"]+)"/i.exec(html)?.[1] ?? e.dataTransfer.getData("text/uri-list") ?? e.dataTransfer.getData("text/plain");
    if (url && /^(https?:|data:image|\/)/.test(url.trim())) void designer.addUrl(url.trim());
  };

  return (
    <div
      ref={ref}
      data-design-stage
      className={`absolute inset-0 overflow-hidden ${editable ? "" : "pointer-events-none"}`}
      onPointerDown={() => editable && designer.select(undefined)}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onDragOver={(e) => editable && e.preventDefault()}
      onDrop={onDrop}
      onClick={(e) => e.stopPropagation()}
    >
      {editable && <div className="pointer-events-none absolute inset-[12%_22%_18%] rounded border border-dashed border-gray-400/70" aria-hidden />}
      {elements
        .filter((el) => el.view === view)
        .map((el) => {
          const { w, h } = sizeOf(el);
          const picked = editable && selected?.id === el.id;
          return (
            <div
              key={el.id}
              data-design-el={el.kind}
              className={`absolute ${editable ? "cursor-move touch-none" : ""} ${picked ? "outline-1 outline-dashed outline-gray-500" : ""}`}
              style={{ left: (el.x - w / 2) * px, top: (el.y - h / 2) * px, width: w * px, height: h * px, transform: `rotate(${el.rotation}deg)` }}
              onPointerDown={(e) => editable && begin(e, "move", el)}
            >
              <DesignElementView el={el} px={px} />
              {picked && (
                <>
                  <button type="button" aria-label="Delete" onPointerDown={(e) => e.stopPropagation()} onClick={() => designer.remove(el.id)} className={`${HANDLE} -left-3.5 -top-3.5 text-rose-500`}>
                    <X size={15} />
                  </button>
                  <button type="button" aria-label="Rotate" onPointerDown={(e) => begin(e, "rotate", el)} className={`${HANDLE} -right-3.5 -top-3.5 cursor-grab text-secondary`}>
                    <RotateCw size={14} />
                  </button>
                  <button type="button" aria-label="Duplicate" onPointerDown={(e) => e.stopPropagation()} onClick={() => designer.duplicate(el.id)} className={`${HANDLE} -bottom-3.5 -left-3.5 text-secondary`}>
                    <CopyPlus size={14} />
                  </button>
                  <button type="button" aria-label="Resize" onPointerDown={(e) => begin(e, "resize", el)} className={`${HANDLE} -bottom-3.5 -right-3.5 cursor-nwse-resize text-secondary`}>
                    <MoveDiagonal2 size={14} />
                  </button>
                </>
              )}
            </div>
          );
        })}
    </div>
  );
}
