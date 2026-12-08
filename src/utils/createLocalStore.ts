"use client";

import { useSyncExternalStore } from "react";
import { toast } from "react-toastify";

/**
 * Tiny localStorage-backed store for modules that have no backend yet.
 * One snapshot shared by every component, kept in sync with
 * `useSyncExternalStore`. Swap the actions for API mutations later —
 * components only use the hook + the module's actions.
 */
export function createLocalStore<S extends object>(storageKey: string, seed: S) {
  let state: S | null = null;
  const listeners = new Set<() => void>();

  const load = (): S => {
    if (state) return state;
    if (typeof window === "undefined") return seed;
    try {
      const raw = window.localStorage.getItem(storageKey);
      state = raw ? { ...seed, ...(JSON.parse(raw) as S) } : seed;
    } catch {
      state = seed;
    }
    return state;
  };

  const persist = (next: S) => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      toast.error("Browser storage is full — some changes may not be kept.");
    }
  };

  const setState = (updater: (s: S) => S) => {
    state = updater(load());
    persist(state);
    listeners.forEach((l) => l());
  };

  // Another tab wrote the same key → reload so every open tab stays in sync.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== storageKey) return;
    state = null;
    load();
    listeners.forEach((l) => l());
  };

  const subscribe = (listener: () => void) => {
    if (listeners.size === 0 && typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
    }
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && typeof window !== "undefined") {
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
