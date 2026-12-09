"use client";

import { cn } from "@/src/lib/utils";
import {
  CanvasShapeKind,
  ICanvasDoc,
  ICanvasElement,
  ICanvasNote,
  PAPER_SIZES,
} from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { addCanvasUpload, removeCanvasUpload, useCanvasUploads } from "../hooks/useWorkspaceStore";
import { dateTime } from "../utils/workspaceUtils";
import CanvasAssetsPanel from "./CanvasAssetsPanel";
import CanvasFormatPanel from "./CanvasFormatPanel";
import CanvasPage from "./CanvasPage";
import CanvasPagesRail from "./CanvasPagesRail";
import CanvasToolbar from "./CanvasToolbar";
import Splitter from "./Splitter";
import CanvasNotes from "./Notes/CanvasNotes";
import { useCanvasHistory } from "./hooks/useCanvasHistory";
import { useCanvasLayout } from "./hooks/useCanvasLayout";
import { AlignMode, ArrangeMode, CanvasHeader, CanvasTool, DrawStyle, ElementsUpdater } from "./types";
import { HEADER_H, bounds, makeElement, newPage, toCanvasUpload } from "./utils/canvasDoc";
import { cropPatch, imageRatio, ratioCrop, FULL_CROP } from "./utils/imageCrop";
import { fitAutoSize } from "./utils/textLayout";

interface CanvasWorkspaceProps {
  initialDoc: ICanvasDoc;
  header: CanvasHeader;
  /** Name of the downloaded PDF. */
  fileName: string;
  /** Approved canvases are locked until moved back to Draft. */
  approved: boolean;
  itemImages: { src: string; label: string }[];
  dataRows: { label: string; value: string }[];
  onSave: (doc: ICanvasDoc, finish: boolean) => void;
  onApprove: (doc: ICanvasDoc) => void;
  onBackToDraft: () => void;
  onCancel: () => void;
}

const TOOL_KEYS: Record<string, CanvasTool> = { v: "select", l: "line", a: "arrow", p: "pen", s: "shape", t: "text" };

export default function CanvasWorkspace({
  initialDoc,
  header,
  fileName,
  approved,
  itemImages,
  dataRows,
  onSave,
  onApprove,
  onBackToDraft,
  onCancel,
}: CanvasWorkspaceProps) {
  const history = useCanvasHistory(initialDoc);
  const { doc, set, preview, commit, undo, redo } = history;
  const uploads = useCanvasUploads();
  const pasteRef = useRef<(files: File[]) => void>(() => {});

  const [pageIndex, setPageIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [croppingId, setCroppingId] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [busy, setBusy] = useState(false);
  const layout = useCanvasLayout();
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
        pages: d.pages.map((p) => (p.id === page.id ? { ...p, elements: fitAutoSize(p.elements, fn(p.elements)) } : p)),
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
    if (mode === "flipH" || mode === "flipV")
      return updateElements((els) => els.map((e) => (selectedIds.includes(e.id) ? { ...e, [mode]: !e[mode] } : e)), "set");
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

  /** Picture files dropped or pasted straight onto the page. */
  const insertFiles = async (files: File[], x?: number, y?: number) => {
    for (const f of files.filter((file) => file.type.startsWith("image/"))) {
      try {
        insertImage(await toCanvasUpload(f), x, y);
      } catch (e) {
        toast.error((e as Error).message);
      }
    }
  };

  // ── Image options (single selected image) ──
  const image = selected.length === 1 && selected[0].kind === "image" ? selected[0] : undefined;

  const cropToRatio = (ratio: number | null) => {
    if (image) patchSelected(cropPatch(image, ratio ? ratioCrop(image, ratio) : FULL_CROP));
  };

  const replaceImage = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !image) return;
    try {
      const src = await toCanvasUpload(file);
      const ratio = await imageRatio(src);
      patchSelected({ src, crop: undefined, h: image.w / ratio });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const resetImage = async () => {
    if (!image?.src) return;
    try {
      const ratio = await imageRatio(image.src);
      const w = image.w / (image.crop?.w ?? 1);
      updateElements(
        (els) =>
          els.map((e) =>
            e.id === image.id
              ? { ...e, w, h: w / ratio, crop: undefined, fit: undefined, flipH: undefined, flipV: undefined, dash: undefined, rotation: 0, stroke: "none", fill: "none" }
              : e
          ),
        "set"
      );
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const updateNotes = (fn: (notes: ICanvasNote[]) => ICanvasNote[], record: boolean) => {
    const apply = (d: ICanvasDoc) => ({ ...d, pages: d.pages.map((p) => (p.id === page.id ? { ...p, notes: fn(p.notes) } : p)) });
    if (record) set(apply);
    else preview(apply);
  };

  const openPage = (index: number) => {
    commit();
    setPageIndex(index);
    setSelectedIds([]);
    setEditingId(null);
    setCroppingId(null);
  };

  const movePage = (id: string, targetId: string, after: boolean) => {
    const moving = doc.pages.find((p) => p.id === id);
    if (!moving) return;
    const pages = doc.pages.filter((p) => p.id !== id);
    pages.splice(pages.findIndex((p) => p.id === targetId) + (after ? 1 : 0), 0, moving);
    set((d) => ({ ...d, pages }));
    // Stay on the page that was open.
    setPageIndex(pages.findIndex((p) => p.id === page.id));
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
    setPageIndex((i) => Math.max(0, Math.min(index < i ? i - 1 : i, doc.pages.length - 2)));
    setSelectedIds([]);
  };

  // Keyboard shortcuts (ignored while typing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (approved || editingId || t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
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
  }, [approved, editingId, selectedIds, undo, redo, deleteSelected, duplicateSelected, updateElements]);

  // Ctrl+V: pictures copied from elsewhere (Snip tool, browser, …).
  useEffect(() => {
    pasteRef.current = (files) => void insertFiles(files);
  });
  useEffect(() => {
    if (approved) return;
    const onPaste = (e: ClipboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.isContentEditable || ["INPUT", "TEXTAREA"].includes(t.tagName)) return;
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
      if (!files.length) return;
      e.preventDefault();
      pasteRef.current(files);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [approved]);

  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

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

  const approve = () => {
    commit();
    onApprove(doc);
    history.markSaved();
    setSelectedIds([]);
    setEditingId(null);
    setCroppingId(null);
    setTool("select");
  };

  const pageHeader = { ...header, right: `${header.right} ${dateTime(doc.updatedAt)}` };

  const exportAs = async (kind: "pdf" | "print") => {
    setBusy(true);
    try {
      const { downloadCanvasPdf, printCanvas } = await import("./utils/canvasExport");
      if (kind === "pdf") await downloadCanvasPdf(doc, pageHeader, fileName);
      else await printCanvas(doc, pageHeader);
    } catch {
      toast.error(
        kind === "pdf"
          ? "This browser could not make the PDF — use Print and choose “Save as PDF”."
          : "Could not open the print dialog."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden border border-orange-300 bg-white",
        fullscreen ? "fixed inset-0 z-45" : "h-[calc(100vh-11rem)] min-h-[34rem] rounded-lg"
      )}
    >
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
        approved={approved}
        busy={busy}
        onApprove={approve}
        onBackToDraft={onBackToDraft}
        onPdf={() => void exportAs("pdf")}
        onPrint={() => void exportAs("print")}
        onFullscreen={() => {
          if (document.fullscreenElement) void document.exitFullscreen();
          else void document.documentElement.requestFullscreen();
        }}
      />

      <div className="flex min-h-0 flex-1">
        <aside className="shrink-0" style={{ width: layout.rail }}>
          <CanvasPagesRail
            pages={doc.pages}
            paper={paper}
            pageIndex={pageIndex}
            readOnly={approved}
            onSelect={openPage}
            onAdd={addPage}
            onRemove={removePage}
            onMove={movePage}
          />
        </aside>
        <Splitter label="Drag to resize the page list" onDrag={(dx) => layout.resize("rail", dx)} onEnd={layout.save} />

        <div className="min-w-40 flex-1 overflow-auto bg-[#EEF1F6] p-4">
          <div className="mx-auto w-max">
            <div className="shadow-md">
              <CanvasPage
                page={page}
                paper={paper}
                zoom={zoom}
                tool={tool}
                shapeKind={shapeKind}
                drawStyle={drawStyle}
                header={pageHeader}
                readOnly={approved}
                selectedIds={selectedIds}
                editingId={editingId}
                croppingId={croppingId}
                onCrop={setCroppingId}
                onSelect={setSelectedIds}
                onEditText={setEditingId}
                onToolDone={() => setTool("select")}
                updateElements={updateElements}
                commit={commit}
                onDropImage={(src, x, y) => insertImage(src, x, y)}
                onDropFiles={(files, x, y) => void insertFiles(Array.from(files), x, y)}
              />
            </div>
          </div>
        </div>

        <Splitter label="Drag to resize the notes" onDrag={(dx) => layout.resize("notes", -dx)} onEnd={layout.save} />
        <div className="shrink-0" style={{ width: layout.notes }}>
          <CanvasNotes
            key={page.id}
            notes={page.notes}
            pageNumber={pageIndex + 1}
            readOnly={approved}
            onChange={updateNotes}
            onCommit={commit}
          />
        </div>

        {/* Right panel */}
        {!approved && (
        <aside className="w-60 shrink-0 overflow-y-auto border-l border-light-dark bg-white">
          {selected.length > 0 ? (
            <CanvasFormatPanel
              selected={selected}
              onChange={patchSelected}
              onAlign={align}
              onArrange={arrange}
              onCrop={() => image && setCroppingId(image.id)}
              onCropRatio={cropToRatio}
              onReplaceImage={(files) => void replaceImage(files)}
              onResetImage={() => void resetImage()}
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
        )}
      </div>
    </div>
  );
}
