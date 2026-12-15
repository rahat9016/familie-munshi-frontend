"use client";

import { useSyncExternalStore } from "react";
import { toast } from "react-toastify";
import { freeLocalStorage, largeStorage } from "./largeStorage";

const FULL_TOAST_ID = "browser-storage-full";

/** Names what fills the storage, so it can be fixed instead of guessed. */
const showStorageFull = () => {
  const [largest] = Object.entries(window.localStorage)
    .map(([key, value]) => ({ key, mb: (key.length + value.length) / 1024 / 1024 }))
    .sort((a, b) => b.mb - a.mb);
  const cause = largest ? ` ("${largest.key}" uses ${largest.mb.toFixed(1)} MB)` : "";
  toast.error(`Browser storage is full${cause} — some changes may not be kept.`, {
    toastId: FULL_TOAST_ID,
  });
};

/**
 * Tiny localStorage-backed store for modules that have no backend yet.
 * One snapshot shared by every component, kept in sync with
 * `useSyncExternalStore`. Swap the actions for API mutations later —
 * components only use the hook + the module's actions.
 *
 * `large` keeps the data in IndexedDB instead, for modules that can outgrow
 * localStorage (~5MB for the whole site). Their pages need a LargeStorageGate.
 */
export function createLocalStore<S extends object>(
  storageKey: string,
  seed: S,
  { large = false }: { large?: boolean } = {}
) {
  let state: S | null = null;
  const listeners = new Set<() => void>();

  const load = (): S => {
    if (state) return state;
    if (typeof window === "undefined") return seed;
    // Outside the try: "not loaded yet" must not fall back to the seed.
    const saved = large ? largeStorage.getItem(storageKey) : null;
    try {
      const raw = large ? saved : window.localStorage.getItem(storageKey);
      state = raw ? { ...seed, ...(JSON.parse(raw) as S) } : seed;
    } catch {
      state = seed;
    }
    return state;
  };

  const persist = (next: S) => {
    if (large) {
      largeStorage.setItem(storageKey, JSON.stringify(next));
      return;
    }
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Make room by moving module data to IndexedDB, then save the latest state.
      freeLocalStorage()
        .then(() => window.localStorage.setItem(storageKey, JSON.stringify(load())))
        .catch(showStorageFull);
    }
  };

  const setState = (updater: (s: S) => S) => {
    state = updater(load());
    persist(state);
    listeners.forEach((l) => l());
  };

  // Another tab wrote the same key → reload so every open tab stays in sync.
  const reload = () => {
    state = null;
    load();
    listeners.forEach((l) => l());
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === storageKey) reload();
  };
  if (large) largeStorage.subscribe(storageKey, reload);

  const subscribe = (listener: () => void) => {
    if (!large && listeners.size === 0 && typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
    }
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (!large && listeners.size === 0 && typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    };
  };

  const useStore = (): S => useSyncExternalStore(subscribe, load, () => seed);

  return { useStore, setState, getState: load };
}

export const newLocalId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const nowIso = () => new Date().toISOString();

/** Replace the item with `id` by merging `patch` into it. */
export const patchById = <T extends { id: string }>(
  list: T[],
  id: string,
  patch: Partial<T>
) => list.map((item) => (item.id === id ? { ...item, ...patch } : item));
