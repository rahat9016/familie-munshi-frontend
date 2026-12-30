"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { DesignElement, DesignPanel, NamesNumbersSetup } from "../types";
import { DEFAULT_NAMES, duplicateOf, fromInches, namesNumbersView, newImage, newText, TEXT_DEFAULTS } from "../utils/designElements";
import { readPicture, readPictureUrl } from "../utils/designImage";
import { loadDesign, saveDesign, takeCarriedDesign } from "../utils/designStore";

const HISTORY = 100;

/**
 * Everything "Start Designing" keeps for one product page: the elements with
 * undo/redo, the picked element and panel, and the saved design.
 */
export function useProductDesigner(slug: string, colorId: string, views: number) {
  const params = useSearchParams();
  const [designing, setDesigning] = useState(false);
  const [panel, setPanel] = useState<DesignPanel>(null);
  const [history, setHistory] = useState<{ stack: DesignElement[][]; at: number }>({ stack: [[]], at: 0 });
  const [selectedId, setSelectedId] = useState<string>();
  const [view, setView] = useState(0);
  const [hasSaved, setHasSaved] = useState(false);
  const [names, setNames] = useState<NamesNumbersSetup>(DEFAULT_NAMES);
  const elements = history.stack[history.at];
  const selected = elements.find((e) => e.id === selectedId);

  // A saved design (or one brought over with "Change Product") shows on the picture.
  useEffect(() => {
    let alive = true;
    void (async () => {
      const carried = params.get("design") === "carry" ? await takeCarriedDesign() : null;
      const saved = carried ? { elements: carried, colorId, savedAt: new Date().toISOString() } : await loadDesign(slug);
      if (!alive || !saved?.elements.length) return;
      setHistory({ stack: [saved.elements], at: 0 });
      setHasSaved(true);
      if (carried) {
        await saveDesign(slug, saved);
        toast.success("Your design is on this product now");
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  /** `merge` = replace the last step (dragging, sliders) instead of adding one. */
  const apply = useCallback((next: DesignElement[], merge = false) => {
    setHistory(({ stack, at }) => {
      const kept = stack.slice(0, at + (merge ? 0 : 1));
      const grown = [...kept, next].slice(-HISTORY);
      return { stack: grown, at: grown.length - 1 };
    });
  }, []);

  const patch = (id: string, change: Partial<DesignElement>, merge = false) =>
    apply(elements.map((e) => (e.id === id ? ({ ...e, ...change } as DesignElement) : e)), merge);

  const add = (el: DesignElement) => {
    apply([...elements, el]);
    setSelectedId(el.id);
  };

  const addFiles = async (files: File[]) => {
    for (const file of files) {
      try {
        const p = await readPicture(file);
        add(newImage(p.src, p.name, p.ratio, view));
        setPanel("upload");
      } catch {
        toast.error(`Could not open ${file.name}`);
      }
    }
  };

  const addUrl = async (url: string, name?: string) => {
    try {
      const p = await readPictureUrl(url);
      add(newImage(p.src, name ?? p.name, p.ratio, view));
      setPanel("upload");
    } catch {
      toast.error("Could not load this picture");
    }
  };

  const addText = () => {
    add(newText("A Text", view));
    setPanel("text");
  };

  const remove = (id: string) => {
    apply(elements.filter((e) => e.id !== id));
    setSelectedId(undefined);
  };

  const duplicate = (id: string) => {
    const el = elements.find((e) => e.id === id);
    if (el) add(duplicateOf(el));
  };

  /** Layering: one step towards the front (1) or the back (-1). */
  const layer = (id: string, step: 1 | -1) => {
    const i = elements.findIndex((e) => e.id === id);
    const to = i + step;
    if (i < 0 || to < 0 || to >= elements.length) return;
    const next = [...elements];
    [next[i], next[to]] = [next[to], next[i]];
    apply(next);
  };

  const resetSelected = () => {
    if (!selected) return;
    if (selected.kind === "image")
      patch(selected.id, { src: selected.original, rotation: 0, flipX: false, flipY: false, oneColor: "", removeBg: false, crop: [0, 0, 0, 0] });
    else patch(selected.id, { ...TEXT_DEFAULTS, size: selected.role === "number" ? fromInches(names.numberHeight) : 0.08 });
  };

  /** Names & Numbers: keeps one name line and one number line in step with the setup. */
  const applyNames = (setup: NamesNumbersSetup, values?: { name?: string; number?: string }) => {
    setNames(setup);
    const at = namesNumbersView(setup, views);
    const line = (role: "name" | "number", on: boolean, text: string, y: number, height: number) => {
      const found = elements.find((e) => e.kind === "text" && e.role === role);
      if (!on) return [];
      const base = found?.kind === "text" ? found : newText(text, at, { role, y, font: "Arial Black" });
      return [{ ...base, view: at, color: setup.color, size: fromInches(height), text: values?.[role] ?? base.text } as DesignElement];
    };
    const rest = elements.filter((e) => !(e.kind === "text" && e.role));
    apply([...rest, ...line("name", setup.names, "NAME", 0.28, setup.nameHeight), ...line("number", setup.numbers, "00", 0.45, setup.numberHeight)]);
    setView(at);
  };

  /** Picking an element opens its panel; clicking beside closes Edit Upload / Edit Text. */
  const select = (id?: string) => {
    setSelectedId(id);
    const el = elements.find((e) => e.id === id);
    if (el) setPanel(el.kind === "image" ? "upload" : el.role ? "names" : "text");
    else setPanel((p) => (p === "upload" || p === "text" ? null : p));
  };

  const undo = () => setHistory((h) => ({ ...h, at: Math.max(0, h.at - 1) }));
  const redo = () => setHistory((h) => ({ ...h, at: Math.min(h.stack.length - 1, h.at + 1) }));

  const start = () => {
    setDesigning(true);
    setPanel(null);
  };

  const save = async () => {
    await saveDesign(slug, { elements, colorId, savedAt: new Date().toISOString() });
    setDesigning(false);
    setPanel(null);
    setSelectedId(undefined);
    setHasSaved(elements.length > 0);
    toast.success("Design saved");
  };

  return {
    designing,
    panel,
    setPanel,
    elements,
    selected,
    select,
    view,
    setView,
    names,
    hasSaved,
    canUndo: history.at > 0,
    canRedo: history.at < history.stack.length - 1,
    apply,
    patch,
    add,
    addFiles,
    addUrl,
    addText,
    remove,
    duplicate,
    layer,
    resetSelected,
    applyNames,
    undo,
    redo,
    start,
    save,
  };
}

export type ProductDesigner = ReturnType<typeof useProductDesigner>;
