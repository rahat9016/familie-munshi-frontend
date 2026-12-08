"use client";

import {
  IPom,
  ISize,
  ISizeChartTemplate,
  ISizeRange,
} from "@/src/types/sizeChart";
import { useSyncExternalStore } from "react";
import { toast } from "react-toastify";
import {
  SEED_POMS,
  SEED_SIZE_RANGES,
  SEED_SIZES,
  SEED_TEMPLATES,
} from "../data/mockSizeChartData";
import { newId, nowIso } from "../utils/sizeChartUtils";

/**
 * Local store for the Size Chart module until the backend exists.
 * One snapshot shared by every tab, persisted to localStorage.
 * Swap these actions for API mutations later — components only use the
 * hook + `sizeChartActions`.
 */
export interface SizeChartState {
  sizes: ISize[];
  ranges: ISizeRange[];
  poms: IPom[];
  templates: ISizeChartTemplate[];
}

const STORAGE_KEY = "sizeChart.v1";

const SEED: SizeChartState = {
  sizes: SEED_SIZES,
  ranges: SEED_SIZE_RANGES,
  poms: SEED_POMS,
  templates: SEED_TEMPLATES,
};

let state: SizeChartState | null = null;
const listeners = new Set<() => void>();

const load = (): SizeChartState => {
  if (state) return state;
  if (typeof window === "undefined") return SEED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    state = raw ? { ...SEED, ...(JSON.parse(raw) as SizeChartState) } : SEED;
  } catch {
    state = SEED;
  }
  return state;
};

const persist = (next: SizeChartState) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    toast.error(
      "Browser storage is full — remove some images to keep changes."
    );
  }
};

const setState = (updater: (s: SizeChartState) => SizeChartState) => {
  state = updater(load());
  persist(state);
  listeners.forEach((l) => l());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useSizeChartStore(): SizeChartState {
  return useSyncExternalStore(subscribe, load, () => SEED);
}

/** Current state outside render (e.g. right after an inline edit commits). */
export const getSizeChartState = load;

// ── Helpers ────────────────────────────────────────────────────────────

const patchById = <T extends { id: string }>(
  list: T[],
  id: string,
  patch: Partial<T> | ((item: T) => Partial<T>)
) =>
  list.map((item) =>
    item.id === id
      ? { ...item, ...(typeof patch === "function" ? patch(item) : patch) }
      : item
  );

const copyName = (name: string, taken: string[]) => {
  let n = 1;
  let candidate = `${name} (copy)`;
  while (taken.includes(candidate)) candidate = `${name} (copy ${++n})`;
  return candidate;
};

// ── Actions ────────────────────────────────────────────────────────────

export const sizeChartActions = {
  // Sizes
  addSize: (data: Omit<ISize, "id" | "createdAt">) => {
    const item: ISize = { ...data, id: newId("sz"), createdAt: nowIso() };
    setState((s) => ({ ...s, sizes: [...s.sizes, item] }));
    return item;
  },
  updateSize: (id: string, patch: Partial<ISize>) =>
    setState((s) => ({ ...s, sizes: patchById(s.sizes, id, patch) })),
  deleteSize: (id: string) =>
    setState((s) => ({ ...s, sizes: s.sizes.filter((x) => x.id !== id) })),

  // Size ranges
  addRange: (data: Omit<ISizeRange, "id" | "createdAt">) => {
    const item: ISizeRange = { ...data, id: newId("sr"), createdAt: nowIso() };
    setState((s) => ({ ...s, ranges: [...s.ranges, item] }));
    return item;
  },
  updateRange: (
    id: string,
    patch: Partial<ISizeRange> | ((r: ISizeRange) => Partial<ISizeRange>)
  ) => setState((s) => ({ ...s, ranges: patchById(s.ranges, id, patch) })),
  duplicateRange: (id: string) =>
    setState((s) => {
      const src = s.ranges.find((r) => r.id === id);
      if (!src) return s;
      const copy: ISizeRange = {
        ...structuredClone(src),
        id: newId("sr"),
        name: copyName(
          src.name,
          s.ranges.map((r) => r.name)
        ),
        createdAt: nowIso(),
      };
      return { ...s, ranges: [...s.ranges, copy] };
    }),
  deleteRange: (id: string) =>
    setState((s) => ({ ...s, ranges: s.ranges.filter((r) => r.id !== id) })),

  // POMs
  addPom: (data: Omit<IPom, "id" | "createdAt">) => {
    const item: IPom = { ...data, id: newId("pom"), createdAt: nowIso() };
    setState((s) => ({ ...s, poms: [...s.poms, item] }));
    return item;
  },
  updatePom: (id: string, patch: Partial<IPom>) =>
    setState((s) => ({ ...s, poms: patchById(s.poms, id, patch) })),
  deletePom: (id: string) =>
    setState((s) => ({ ...s, poms: s.poms.filter((p) => p.id !== id) })),

  // Templates
  addTemplate: (data: Omit<ISizeChartTemplate, "id" | "createdAt">) => {
    const item: ISizeChartTemplate = {
      ...data,
      id: newId("sct"),
      createdAt: nowIso(),
    };
    setState((s) => ({ ...s, templates: [...s.templates, item] }));
    return item;
  },
  updateTemplate: (
    id: string,
    patch:
      | Partial<ISizeChartTemplate>
      | ((t: ISizeChartTemplate) => Partial<ISizeChartTemplate>)
  ) =>
    setState((s) => ({ ...s, templates: patchById(s.templates, id, patch) })),
  duplicateTemplate: (id: string) =>
    setState((s) => {
      const src = s.templates.find((t) => t.id === id);
      if (!src) return s;
      const copy: ISizeChartTemplate = {
        ...structuredClone(src),
        id: newId("sct"),
        name: copyName(
          src.name,
          s.templates.map((t) => t.name)
        ),
        status: "Draft",
        documents: [],
        createdAt: nowIso(),
      };
      return { ...s, templates: [...s.templates, copy] };
    }),
  deleteTemplate: (id: string) =>
    setState((s) => ({
      ...s,
      templates: s.templates.filter((t) => t.id !== id),
    })),

  /** Dev helper: back to the PDF sample data. */
  resetDemoData: () => setState(() => SEED),
};
