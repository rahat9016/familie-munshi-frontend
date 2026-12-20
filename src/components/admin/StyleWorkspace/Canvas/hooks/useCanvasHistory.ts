"use client";

import { ICanvasDoc } from "@/src/types/styleWorkspace";
import { useCallback, useRef, useState } from "react";

type Updater = ICanvasDoc | ((d: ICanvasDoc) => ICanvasDoc);

/**
 * Undo/redo for the canvas document. `set(next)` records a step;
 * `preview(next)` updates without recording (live drag) — call `commit()`
 * when the gesture ends to record the whole gesture as one step.
 */
export function useCanvasHistory(initial: ICanvasDoc) {
  const [doc, setDoc] = useState(initial);
  const current = useRef(initial);
  /** The document as last saved; anything else is unsaved work. */
  const saved = useRef(initial);
  const past = useRef<ICanvasDoc[]>([]);
  const future = useRef<ICanvasDoc[]>([]);
  const gestureStart = useRef<ICanvasDoc | null>(null);
  const [dirty, setDirty] = useState(false);
  const [counts, setCounts] = useState({ undo: 0, redo: 0 });
  const sync = () => setCounts({ undo: past.current.length, redo: future.current.length });

  const apply = (value: ICanvasDoc) => {
    current.current = value;
    setDoc(value);
  };

  const record = (prev: ICanvasDoc) => {
    past.current = [...past.current.slice(-80), prev];
    future.current = [];
    setDirty(true);
    sync();
  };

  const resolve = (next: Updater) =>
    typeof next === "function" ? next(current.current) : next;

  const set = useCallback((next: Updater) => {
    const prev = current.current;
    const value = resolve(next);
    if (value === prev) return;
    record(prev);
    apply(value);
    // Helpers only touch refs and state setters, which are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const preview = useCallback((next: Updater) => {
    if (!gestureStart.current) gestureStart.current = current.current;
    apply(resolve(next));
    // Helpers only touch refs and state setters, which are stable.
     
  }, []);

  /** Changes the document without an undo step or unsaved mark. */
  const replace = useCallback((next: (d: ICanvasDoc) => ICanvasDoc) => {
    const wasSaved = current.current === saved.current;
    apply(next(current.current));
    if (wasSaved) saved.current = current.current;
  }, []);

  const markSaved = useCallback(() => {
    saved.current = current.current;
    setDirty(false);
  }, []);

  /** Unsaved work — also a live edit not committed yet (text being typed). */
  const hasUnsaved = useCallback(() => current.current !== saved.current, []);

  /** The latest document, for callbacks that outlive a render (leaving the page). */
  const latest = useCallback(() => current.current, []);

  const commit = useCallback(() => {
    const start = gestureStart.current;
    gestureStart.current = null;
    if (start && start !== current.current) record(start);
    // Helpers only touch refs and state setters, which are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const undo = useCallback(() => {
    const prev = past.current.pop();
    if (!prev) return;
    future.current = [current.current, ...future.current];
    apply(prev);
    setDirty(true);
    sync();
    // Helpers only touch refs and state setters, which are stable.
     
  }, []);

  const redo = useCallback(() => {
    const [next, ...rest] = future.current;
    if (!next) return;
    future.current = rest;
    past.current = [...past.current, current.current];
    apply(next);
    setDirty(true);
    sync();
    // Helpers only touch refs and state setters, which are stable.
     
  }, []);

  return {
    doc,
    set,
    preview,
    replace,
    commit,
    undo,
    redo,
    canUndo: counts.undo > 0,
    canRedo: counts.redo > 0,
    dirty,
    markSaved,
    hasUnsaved,
    latest,
  };
}
