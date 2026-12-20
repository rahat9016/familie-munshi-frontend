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
import { BoxSelect, ClipboardPaste, Copy, CopyPlus, Scissors, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { addCanvasUpload, removeCanvasUpload, useCanvasUploads } from "../hooks/useWorkspaceStore";
import { dateTime } from "../utils/workspaceUtils";
import CanvasAssetsPanel from "./CanvasAssetsPanel";
import CanvasContextMenu from "./CanvasContextMenu";
import CanvasFormatPanel from "./CanvasFormatPanel";
import CanvasPage from "./CanvasPage";
import CanvasPagesRail from "./CanvasPagesRail";
import CanvasToolbar from "./CanvasToolbar";
import Splitter from "./Splitter";
import CanvasNotes from "./Notes/CanvasNotes";
import { useCanvasHistory } from "./hooks/useCanvasHistory";
import { useCanvasLayout } from "./hooks/useCanvasLayout";
import { useFitZoom } from "./hooks/useFitZoom";
import {
  AlignMode,
  ArrangeMode,
  CanvasHeader,
  CanvasMenuItem,
  CanvasTool,
  CanvasZoom,
  DrawStyle,
  ElementsUpdater,
} from "./types";
import { CanvasClip, copyToClip, placeClip, readClip } from "./utils/canvasClipboard";
import { HEADER_H, bounds, makeElement, newPage, toCanvasUpload } from "./utils/canvasDoc";
import { visualBox } from "./utils/geometry";
import { cropPatch, hugPatch, imageRatio, keepsRatio, ratioCrop, FULL_CROP } from "./utils/imageCrop";
import { fitAutoSize } from "./utils/textLayout";

interface CanvasWorkspaceProps {
  initialDoc: ICanvasDoc;
  header: CanvasHeader;
  /** Name of the downloaded PDF. */
  fileName: string;
  /** Approved canvases are locked until moved back to Draft. */
  approved: boolean;
  /** Saved & finished earlier: opens in view mode. */
  finished: boolean;
  itemImages: { src: string; label: string }[];
  dataRows: { label: string; value: string }[];
  onSave: (doc: ICanvasDoc, finish: boolean) => void;
  /** Leaving with unsaved work (back arrow, other page, closing the tab) keeps it. */
  onAutoSave: (doc: ICanvasDoc) => void;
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
  finished: initialFinished,
  itemImages,
  dataRows,
  onSave,
  onAutoSave,
  onApprove,
  onBackToDraft,
  onCancel,
}: CanvasWorkspaceProps) {
  const history = useCanvasHistory(initialDoc);
  const { doc, set, preview, replace, commit, undo, redo } = history;
  const { hasUnsaved, latest, markSaved } = history;
  const uploads = useCanvasUploads();

  const [pageIndex, setPageIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [croppingId, setCroppingId] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [finished, setFinished] = useState(initialFinished);
  const readOnly = approved || finished;
  const layout = useCanvasLayout();
  const [tool, setTool] = useState<CanvasTool>("select");
  const [shapeKind, setShapeKind] = useState<CanvasShapeKind>("rect");
  const [zoom, setZoom] = useState<CanvasZoom>("fit");
  const [drawStyle, setDrawStyle] = useState<DrawStyle>({ stroke: "#E11D48", fill: "none", strokeWidth: 2 });

  const paper = PAPER_SIZES[doc.paper];
  const { areaRef, fitZoom } = useFitZoom(paper.w);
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

  const selectAll = () => {
    setSelectedIds(page.elements.map((e) => e.id));
    setTool("select");
  };

  // ── Clipboard: Ctrl+C / X / V — onto this page, another page or another canvas ──
  const pasteClip = (clip: CanvasClip) => {
    const copies = placeClip(clip, page.elements);
    updateElements((els) => [...els, ...copies], "set");
    setSelectedIds(copies.map((c) => c.id));
    setTool("select");
  };

  /** Menu Copy / Cut: goes through a real copy event, so Ctrl+V and other tabs see it too. */
  const copyFromMenu = (cut: boolean) => {
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      // Unsupported here — the in-memory copy below still serves Paste.
    }
    if (!copied) copyToClip(selected);
    if (cut) deleteSelected();
  };

  /** Menu Paste: canvas elements first, else a picture on the system clipboard. */
  const pasteFromMenu = async () => {
    const clip = readClip();
    if (clip) return pasteClip(clip);
    try {
      const files: File[] = [];
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((t) => t.startsWith("image/"));
        if (type) files.push(new File([await item.getType(type)], "pasted-image", { type }));
      }
      if (files.length) return void insertFiles(files);
    } catch {
      // No permission to read the clipboard — Ctrl+V still works.
    }
    toast.info("Nothing to paste here — copy something first, or press Ctrl+V.");
  };

  const align = (mode: AlignMode) => {
    const target = selected.length > 1 ? bounds(selected) : { x: 0, y: HEADER_H, w: paper.w, h: paper.h - HEADER_H };
    if (mode === "distributeH" || mode === "distributeV") {
      const horiz = mode === "distributeH";
      const start = (e: ICanvasElement) => (horiz ? visualBox(e).x : visualBox(e).y);
      const size = (e: ICanvasElement) => (horiz ? visualBox(e).w : visualBox(e).h);
      const sorted = [...selected].sort((a, b) => start(a) - start(b));
      const total = sorted.reduce((s, e) => s + size(e), 0);
      const gap = ((horiz ? target.w : target.h) - total) / (sorted.length - 1);
      let cursor = horiz ? target.x : target.y;
      const shift: Record<string, number> = {};
      sorted.forEach((e) => {
        shift[e.id] = cursor - start(e);
        cursor += size(e) + gap;
      });
      const axis = horiz ? "x" : "y";
      updateElements((els) => els.map((e) => (e.id in shift ? { ...e, [axis]: e[axis] + shift[e.id] } : e)), "set");
      return;
    }
    updateElements(
      (els) =>
        els.map((e) => {
          if (!selectedIds.includes(e.id)) return e;
          // Rotated elements line up by what is seen on the page.
          const box = visualBox(e);
          const toX = (x: number) => ({ ...e, x: e.x + x - box.x });
          const toY = (y: number) => ({ ...e, y: e.y + y - box.y });
          switch (mode) {
            case "left": return toX(target.x);
            case "center": return toX(target.x + (target.w - box.w) / 2);
            case "right": return toX(target.x + target.w - box.w);
            case "top": return toY(target.y);
            case "middle": return toY(target.y + (target.h - box.h) / 2);
            default: return toY(target.y + target.h - box.h);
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

  const setImageFit = async (fit: NonNullable<ICanvasElement["fit"]>) => {
    if (!image?.src) return;
    const ratio = fit === "contain" ? await imageRatio(image.src).catch(() => null) : null;
    patchSelected({ fit, ...(ratio ? hugPatch(image, ratio) : {}) });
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

  // Older canvases can hold picture boxes with empty space beside the picture.
  useEffect(() => {
    let live = true;
    const images = initialDoc.pages.flatMap((p) => p.elements.filter((e) => e.src && keepsRatio(e)));
    void Promise.all(
      images.map(async (e) => [e.id, await imageRatio(e.src!).catch(() => null)] as const)
    ).then((loaded) => {
      const ratios = new Map(loaded);
      if (!live || !images.some((e) => ratios.get(e.id) && hugPatch(e, ratios.get(e.id)!))) return;
      replace((d) => ({
        ...d,
        pages: d.pages.map((p) => ({
          ...p,
          elements: p.elements.map((e) => {
            const ratio = keepsRatio(e) && ratios.get(e.id);
            return ratio ? { ...e, ...hugPatch(e, ratio) } : e;
          }),
        })),
      }));
    });
    return () => {
      live = false;
    };
  }, [initialDoc, replace]);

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

  // Latest handlers for the keyboard and clipboard listeners below.
  const clipboardRef = useRef<{
    selected: ICanvasElement[];
    copy: (data: DataTransfer | null, cut: boolean) => void;
    paste: (clip: CanvasClip) => void;
    files: (files: File[]) => void;
  } | null>(null);
  const selectAllRef = useRef(selectAll);
  useEffect(() => {
    selectAllRef.current = selectAll;
    clipboardRef.current = {
      selected,
      copy: (data, cut) => {
        copyToClip(selected, data);
        if (cut) deleteSelected();
      },
      paste: pasteClip,
      // Pictures copied from elsewhere (Snip tool, browser, …).
      files: (files) => void insertFiles(files),
    };
  });

  // Keyboard shortcuts (ignored while typing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (readOnly || editingId || t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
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
      } else if (mod && e.key.toLowerCase() === "a") {
        e.preventDefault();
        selectAllRef.current();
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
  }, [readOnly, editingId, selectedIds, undo, redo, deleteSelected, duplicateSelected, updateElements]);

  useEffect(() => {
    if (readOnly) return;
    // Typing, editing text, or real text selected on the page: leave the clipboard to the browser.
    const busyElsewhere = (e: ClipboardEvent) => {
      const t = e.target as HTMLElement;
      return (
        !!editingId ||
        t.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) ||
        !!window.getSelection()?.toString()
      );
    };
    const onCopy = (e: ClipboardEvent) => {
      const handlers = clipboardRef.current;
      if (!handlers || busyElsewhere(e) || !handlers.selected.length) return;
      e.preventDefault();
      handlers.copy(e.clipboardData, e.type === "cut");
    };
    const onPaste = (e: ClipboardEvent) => {
      const handlers = clipboardRef.current;
      if (!handlers || busyElsewhere(e)) return;
      const clip = readClip(e.clipboardData);
      if (clip) {
        e.preventDefault();
        handlers.paste(clip);
        return;
      }
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
      if (!files.length) return;
      e.preventDefault();
      handlers.files(files);
    };
    document.addEventListener("copy", onCopy);
    document.addEventListener("cut", onCopy);
    document.addEventListener("paste", onPaste);
    return () => {
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("cut", onCopy);
      document.removeEventListener("paste", onPaste);
    };
  }, [readOnly, editingId]);

  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Leaving keeps the work: the back arrow, any other page, or closing the tab.
  const onAutoSaveRef = useRef(onAutoSave);
  const discarded = useRef(false);
  useEffect(() => {
    onAutoSaveRef.current = onAutoSave;
  });
  useEffect(() => {
    const flags = discarded;
    const autoSave = () => {
      if (flags.current || !hasUnsaved()) return false;
      onAutoSaveRef.current(latest());
      markSaved();
      return true;
    };
    // Still ask before closing the tab, so the browser has time to store it.
    const onLeave = (e: BeforeUnloadEvent) => {
      if (autoSave()) e.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("beforeunload", onLeave);
      autoSave();
    };
  }, [hasUnsaved, latest, markSaved]);

  /** Back to looking only: nothing selected, no tool in hand. */
  const stopEditing = () => {
    setSelectedIds([]);
    setEditingId(null);
    setCroppingId(null);
    setTool("select");
  };

  const save = (finish: boolean) => {
    commit();
    onSave(doc, finish);
    history.markSaved();
    if (finish) {
      stopEditing();
      setFinished(true);
    }
  };

  const approve = () => {
    commit();
    onApprove(doc);
    history.markSaved();
    stopEditing();
    // "Move to Draft" goes straight back to editing.
    setFinished(false);
  };

  const pageHeader = { ...header, right: `${header.right} ${dateTime(doc.updatedAt)}` };

  const openPdf = async () => {
    // Open the tab right away — browsers block pop-ups opened after an await.
    const tab = window.open("", "_blank");
    setBusy(true);
    try {
      const { buildCanvasPdf } = await import("./utils/canvasExport");
      const pdf = await buildCanvasPdf(doc, pageHeader, fileName);
      if (tab) {
        tab.location.href = String(pdf.output("bloburl"));
      } else {
        pdf.save(`${fileName.replace(/[\\/:*?"<>|]/g, "-")}.pdf`);
        toast.info("Pop-ups are blocked, so the PDF was downloaded instead.");
      }
    } catch {
      tab?.close();
      toast.error("This browser could not make the PDF — use Print and choose “Save as PDF”.");
    } finally {
      setBusy(false);
    }
  };

  const print = async () => {
    setBusy(true);
    try {
      const { printCanvas } = await import("./utils/canvasExport");
      await printCanvas(doc, pageHeader);
    } catch {
      toast.error("Could not open the print dialog.");
    } finally {
      setBusy(false);
    }
  };

  const closeMenu = useCallback(() => setMenu(null), []);
  const hasSelection = selected.length > 0;
  const menuItems: CanvasMenuItem[] = [
    { key: "cut", label: "Cut", icon: Scissors, shortcut: "Ctrl+X", disabled: !hasSelection, onSelect: () => copyFromMenu(true) },
    { key: "copy", label: "Copy", icon: Copy, shortcut: "Ctrl+C", disabled: !hasSelection, onSelect: () => copyFromMenu(false) },
    { key: "paste", label: "Paste", icon: ClipboardPaste, shortcut: "Ctrl+V", onSelect: () => void pasteFromMenu() },
    { key: "duplicate", label: "Duplicate", icon: CopyPlus, shortcut: "Ctrl+D", disabled: !hasSelection, onSelect: duplicateSelected },
    { key: "delete", label: "Delete", icon: Trash2, shortcut: "Del", disabled: !hasSelection, danger: true, onSelect: deleteSelected },
    { key: "all", label: "Select all", icon: BoxSelect, shortcut: "Ctrl+A", disabled: !page.elements.length, onSelect: selectAll },
  ];

  const hasNotes = page.notes.length > 0;
  const notesPane = readOnly ? "viewNotes" : "notes";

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
          if (hasUnsaved() && !window.confirm("Discard unsaved canvas changes?")) return;
          // Cancel throws the changes away — no auto-save on the way out.
          discarded.current = true;
          onCancel();
        }}
        approved={approved}
        finished={finished}
        onEdit={() => setFinished(false)}
        busy={busy}
        onApprove={approve}
        onBackToDraft={onBackToDraft}
        onPdf={() => void openPdf()}
        onPrint={() => void print()}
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
            readOnly={readOnly}
            onSelect={openPage}
            onAdd={addPage}
            onRemove={removePage}
            onMove={movePage}
          />
        </aside>
        <Splitter label="Drag to resize the page list" onDrag={(dx) => layout.resize("rail", dx)} onEnd={layout.save} />

        <div ref={areaRef} className="min-w-40 flex-1 overflow-auto bg-[#EEF1F6] p-2 [scrollbar-gutter:stable]">
          <div className="mx-auto w-max">
            <div className="shadow-md">
              <CanvasPage
                page={page}
                paper={paper}
                zoom={zoom === "fit" ? fitZoom : zoom}
                tool={tool}
                shapeKind={shapeKind}
                drawStyle={drawStyle}
                header={pageHeader}
                readOnly={readOnly}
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
                onContextMenu={setMenu}
              />
            </div>
          </div>
        </div>

        {hasNotes && (
          <Splitter label="Drag to resize the notes" onDrag={(dx) => layout.resize(notesPane, -dx)} onEnd={layout.save} />
        )}
        {/* Without notes the page gets the room. */}
        <div
          className={cn("shrink-0", readOnly && !hasNotes && "hidden")}
          style={{ width: hasNotes ? layout[notesPane] : 32 }}
        >
          <CanvasNotes
            key={page.id}
            notes={page.notes}
            pageNumber={pageIndex + 1}
            readOnly={readOnly}
            collapsed={!hasNotes}
            onChange={updateNotes}
            onCommit={commit}
          />
        </div>

        {menu && !readOnly && (
          <CanvasContextMenu at={menu} items={menuItems} onClose={closeMenu} />
        )}

        {/* Right panel */}
        {!readOnly && (
        <aside className="w-60 shrink-0 overflow-y-auto border-l border-light-dark bg-white">
          {selected.length > 0 ? (
            <CanvasFormatPanel
              selected={selected}
              onChange={patchSelected}
              onAlign={align}
              onArrange={arrange}
              onCrop={() => image && setCroppingId(image.id)}
              onCropRatio={cropToRatio}
              onFit={(fit) => void setImageFit(fit)}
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
