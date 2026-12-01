"use client";

import { cn } from "@/src/lib/utils";
import {
  CanvasShapeKind,
  ICanvasDoc,
  ICanvasElement,
  PAPER_SIZES,
} from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";
import { Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { addCanvasUpload, removeCanvasUpload, useCanvasUploads } from "../hooks/useWorkspaceStore";
import { dateTime } from "../utils/workspaceUtils";
import CanvasAssetsPanel from "./CanvasAssetsPanel";
import CanvasFormatPanel from "./CanvasFormatPanel";
import CanvasPage, { CanvasPageThumb } from "./CanvasPage";
import CanvasToolbar from "./CanvasToolbar";
import { useCanvasHistory } from "./hooks/useCanvasHistory";
import { AlignMode, ArrangeMode, CanvasTool, DrawStyle, ElementsUpdater } from "./types";
import { HEADER_H, bounds, makeElement, newPage, toCanvasUpload } from "./utils/canvasDoc";

interface CanvasWorkspaceProps {
  initialDoc: ICanvasDoc;
  header: { left: string; center: string; right: string };
  itemImages: { src: string; label: string }[];
  dataRows: { label: string; value: string }[];
  onSave: (doc: ICanvasDoc, finish: boolean) => void;
  onCancel: () => void;
}

const TOOL_KEYS: Record<string, CanvasTool> = { v: "select", l: "line", a: "arrow", p: "pen", s: "shape", t: "text" };

export default function CanvasWorkspace({
  initialDoc,
  header,
  itemImages,
  dataRows,
  onSave,
  onCancel,
}: CanvasWorkspaceProps) {
  const history = useCanvasHistory(initialDoc);
  const { doc, set, preview, commit, undo, redo } = history;
  const uploads = useCanvasUploads();
  const rootRef = useRef<HTMLDivElement>(null);

  const [pageIndex, setPageIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tool, setTool] = useState<CanvasTool>("select");
  const [shapeKind, setShapeKind] = useState<CanvasShapeKind>("rect");
  const [zoom, setZoom] = useState(100);
  const [drawStyle, setDrawStyle] = useState<DrawStyle>({ stroke: "#E11D48", fill: "none", strokeWidth: 2 });

  const paper = PAPER_SIZES[doc.paper];
  const page = doc.pages[Math.min(pageIndex, doc.pages.length - 1)];
  const selected = page.elements.filter((e) => selectedIds.includes(e.id));

  const updateElements = useCallback(
    (fn: ElementsUpdater, mode: "set" | "preview") => {
      const apply = (d: ICanvasDoc): ICanvasDoc => ({
        ...d,
        pages: d.pages.map((p) => (p.id === page.id ? { ...p, elements: fn(p.elements) } : p)),
      });
      if (mode === "set") set(apply);
      else preview(apply);
    },
    [page.id, set, preview]
  );

  const patchSelected = (p: Partial<ICanvasElement>) => {
    updateElements((els) => els.map((e) => (selectedIds.includes(e.id) ? { ...e, ...p } : e)), "set");
    // New shapes use the last picked style.
    setDrawStyle((s) => ({
      stroke: p.stroke ?? s.stroke,
      fill: p.fill ?? s.fill,
      strokeWidth: p.strokeWidth ?? s.strokeWidth,
    }));
  };

  const deleteSelected = useCallback(() => {
    if (!selectedIds.length) return;
    updateElements((els) => els.filter((e) => !selectedIds.includes(e.id)), "set");
    setSelectedIds([]);
  }, [selectedIds, updateElements]);

  const duplicateSelected = useCallback(() => {
    if (!selectedIds.length) return;
    const copies: ICanvasElement[] = [];
    updateElements((els) => {
      els.filter((e) => selectedIds.includes(e.id)).forEach((e) => copies.push({ ...e, id: newLocalId("el"), x: e.x + 16, y: e.y + 16 }));
      return [...els, ...copies];
    }, "set");
    setSelectedIds(copies.map((c) => c.id));
  }, [selectedIds, updateElements]);

  const align = (mode: AlignMode) => {
    const target = selected.length > 1 ? bounds(selected) : { x: 0, y: HEADER_H, w: paper.w, h: paper.h - HEADER_H };
    if (mode === "distributeH" || mode === "distributeV") {
      const horiz = mode === "distributeH";
      const sorted = [...selected].sort((a, b) => (horiz ? a.x - b.x : a.y - b.y));
      const total = sorted.reduce((s, e) => s + (horiz ? e.w : e.h), 0);
      const gap = ((horiz ? target.w : target.h) - total) / (sorted.length - 1);
      let cursor = horiz ? target.x : target.y;
      const pos: Record<string, number> = {};
      sorted.forEach((e) => {
        pos[e.id] = cursor;
        cursor += (horiz ? e.w : e.h) + gap;
      });
      updateElements((els) => els.map((e) => (e.id in pos ? { ...e, [horiz ? "x" : "y"]: pos[e.id] } : e)), "set");
      return;
    }
    updateElements(
      (els) =>
        els.map((e) => {
          if (!selectedIds.includes(e.id)) return e;
          switch (mode) {
            case "left": return { ...e, x: target.x };
            case "center": return { ...e, x: target.x + (target.w - e.w) / 2 };
            case "right": return { ...e, x: target.x + target.w - e.w };
            case "top": return { ...e, y: target.y };
            case "middle": return { ...e, y: target.y + (target.h - e.h) / 2 };
            default: return { ...e, y: target.y + target.h - e.h };
          }
        }),
      "set"
    );
  };

  const arrange = (mode: ArrangeMode) => {
    if (mode === "duplicate") return duplicateSelected();
    if (mode === "rotateLeft" || mode === "rotateRight") {
      const d = mode === "rotateLeft" ? -15 : 15;
      return updateElements((els) => els.map((e) => (selectedIds.includes(e.id) ? { ...e, rotation: (e.rotation + d + 360) % 360 } : e)), "set");
    }
    updateElements((els) => {
      const picked = els.filter((e) => selectedIds.includes(e.id));
      const rest = els.filter((e) => !selectedIds.includes(e.id));
      if (mode === "front") return [...rest, ...picked];
      if (mode === "back") return [...picked, ...rest];
      const next = [...els];
      const order = mode === "forward" ? [...picked].reverse() : picked;
      order.forEach((e) => {
        const i = next.findIndex((x) => x.id === e.id);
        const j = mode === "forward" ? i + 1 : i - 1;
        if (j < 0 || j >= next.length || selectedIds.includes(next[j].id)) return;
        [next[i], next[j]] = [next[j], next[i]];
      });
      return next;
    }, "set");
  };

  const insertImage = (src: string, cx?: number, cy?: number) => {
    const img = new Image();
    img.onload = () => {
      const w = Math.min(260, paper.w * 0.45);
      const h = (w * img.naturalHeight) / Math.max(img.naturalWidth, 1);
      const el = makeElement("image", {
        x: (cx ?? paper.w / 2) - w / 2,
        y: Math.max(HEADER_H + 4, (cy ?? paper.h / 3) - h / 2),
        w,
        h,
      }, { src, stroke: "none" });
      updateElements((els) => [...els, el], "set");
      setSelectedIds([el.id]);
      setTool("select");
    };
    img.onerror = () => toast.error("Could not load that image");
    img.src = src;
  };

  const insertText = (text: string) => {
    const el = makeElement("text", { x: 40, y: HEADER_H + 20 + page.elements.length * 6, w: 260, h: 30 }, { text });
    updateElements((els) => [...els, el], "set");
    setSelectedIds([el.id]);
  };

  const upload = async (files: FileList | null) => {
    for (const f of Array.from(files ?? [])) {
      try {
        addCanvasUpload(await toCanvasUpload(f));
      } catch (e) {
        toast.error((e as Error).message);
      }
    }
  };

  const setNotes = (notes: ICanvasDoc["pages"][number]["notes"], record: boolean) => {
    const apply = (d: ICanvasDoc) => ({ ...d, pages: d.pages.map((p) => (p.id === page.id ? { ...p, notes } : p)) });
    if (record) set(apply);
    else preview(apply);
  };

  const addPage = () => {
    const p = newPage();
    set((d) => ({ ...d, pages: [...d.pages.slice(0, pageIndex + 1), p, ...d.pages.slice(pageIndex + 1)] }));
    setPageIndex(pageIndex + 1);
    setSelectedIds([]);
  };

  const removePage = (index: number) => {
    if (doc.pages.length === 1) return;
    set((d) => ({ ...d, pages: d.pages.filter((_, i) => i !== index) }));
    setPageIndex((i) => Math.max(0, Math.min(i, doc.pages.length - 2)));
    setSelectedIds([]);
  };

  // Keyboard shortcuts (ignored while typing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (editingId || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateSelected();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelected();
      } else if (e.key === "Escape") {
        setSelectedIds([]);
        setTool("select");
      } else if (e.key.startsWith("Arrow") && selectedIds.length) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        updateElements((els) => els.map((x) => (selectedIds.includes(x.id) ? { ...x, x: x.x + dx, y: x.y + dy } : x)), "set");
      } else if (!mod && TOOL_KEYS[e.key.toLowerCase()]) {
        setTool(TOOL_KEYS[e.key.toLowerCase()]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editingId, selectedIds, undo, redo, deleteSelected, duplicateSelected, updateElements]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!history.dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [history.dirty]);

  const save = (finish: boolean) => {
    commit();
    onSave(doc, finish);
    history.markSaved();
  };

  return (
    <div ref={rootRef} className="flex h-[calc(100vh-11rem)] min-h-[34rem] flex-col overflow-hidden rounded-lg border border-orange-300 bg-white">
      <CanvasToolbar
        tool={tool}
        shapeKind={shapeKind}
        zoom={zoom}
        paper={doc.paper}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        hasSelection={selectedIds.length > 0}
        onTool={(t) => {
          setTool(t);
          setEditingId(null);
        }}
        onShape={setShapeKind}
        onZoom={setZoom}
        onPaper={(p) => set((d) => ({ ...d, paper: p }))}
        onUndo={undo}
        onRedo={redo}
        onDelete={deleteSelected}
        onDuplicate={duplicateSelected}
        onAddPage={addPage}
        onSave={() => save(false)}
        onSaveFinish={() => save(true)}
        onCancel={() => {
          if (!history.dirty || window.confirm("Discard unsaved canvas changes?")) onCancel();
        }}
        onFullscreen={() => {
          if (document.fullscreenElement) void document.exitFullscreen();
          else void rootRef.current?.requestFullscreen();
        }}
      />

      <div className="grid min-h-0 flex-1 grid-cols-[7.5rem_minmax(0,1fr)_15rem]">
        {/* Pages rail */}
        <aside className="overflow-y-auto border-r border-light-dark bg-light/50 p-2">
          {doc.pages.map((p, i) => (
            <div key={p.id} className="group relative mb-2">
              <button
                type="button"
                onClick={() => {
                  setPageIndex(i);
                  setSelectedIds([]);
                }}
                className={cn("flex w-full gap-1 text-left", i === pageIndex ? "text-sky-700" : "text-secondary-gary")}
              >
                <span className="w-3 text-xs font-semibold">{i + 1}</span>
                <span className={cn("flex-1 overflow-hidden rounded border", i === pageIndex ? "border-sky-500 ring-2 ring-sky-200" : "border-light-dark")}>
                  <CanvasPageThumb page={p} paper={paper} />
                </span>
              </button>
              {doc.pages.length > 1 && (
                <button
                  type="button"
                  aria-label={`Delete page ${i + 1}`}
                  onClick={() => removePage(i)}
                  className="absolute right-1 top-1 hidden size-5 items-center justify-center rounded bg-white text-rose-500 shadow group-hover:flex"
                >
                  <Trash2 className="size-3" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addPage}
            className="ml-4 flex w-[calc(100%-1rem)] items-center justify-center gap-1 rounded border border-dashed border-light-dark py-2 text-xs text-secondary-gary hover:border-sky-500 hover:text-sky-700"
          >
            <Plus className="size-3" /> Page
          </button>
        </aside>

        {/* Page + notes */}
        <div className="overflow-auto bg-[#EEF1F6] p-4">
          <div className="mx-auto flex w-max gap-3">
            <div className="shadow-md">
              <CanvasPage
                page={page}
                paper={paper}
                zoom={zoom}
                tool={tool}
                shapeKind={shapeKind}
                drawStyle={drawStyle}
                header={{ ...header, right: `${header.right} ${dateTime(doc.updatedAt)}` }}
                selectedIds={selectedIds}
                editingId={editingId}
                onSelect={setSelectedIds}
                onEditText={setEditingId}
                onToolDone={() => setTool("select")}
                updateElements={updateElements}
                commit={commit}
                onDropImage={(src, x, y) => insertImage(src, x, y)}
              />
            </div>
            <div className="w-56 shrink-0 self-start rounded-md bg-white p-2 shadow-md" style={{ minHeight: (paper.h * zoom) / 100 }}>
              <p className="mb-2 text-xs font-semibold text-secondary">Notes · page {pageIndex + 1}</p>
              {page.notes.map((n, i) => (
                <div key={n.id} className="relative mb-2">
                  <textarea
                    value={n.text}
                    placeholder={`Note ${i + 1}`}
                    onChange={(e) => setNotes(page.notes.map((x) => (x.id === n.id ? { ...x, text: e.target.value } : x)), false)}
                    onBlur={commit}
                    className="h-20 w-full resize-y rounded border border-yellow-300 bg-yellow-50 p-2 pr-6 text-xs text-secondary outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    aria-label="Remove note"
                    onClick={() => setNotes(page.notes.filter((x) => x.id !== n.id), true)}
                    className="absolute right-1 top-1 text-secondary-gary hover:text-rose-500"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setNotes([...page.notes, { id: newLocalId("note"), text: "" }], true)}
                className="text-xs font-medium text-sky-700 hover:underline"
              >
                + Add Note
              </button>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <aside className="overflow-y-auto border-l border-light-dark bg-white">
          {selected.length > 0 ? (
            <CanvasFormatPanel
              selected={selected}
              paper={paper}
              onChange={patchSelected}
              onAlign={align}
              onArrange={arrange}
            />
          ) : (
            <CanvasAssetsPanel
              itemImages={itemImages}
              uploads={uploads}
              dataRows={dataRows}
              onInsertImage={(src) => insertImage(src)}
              onInsertText={insertText}
              onUpload={(files) => void upload(files)}
              onRemoveUpload={removeCanvasUpload}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
