"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

/**
 * State kept in the page's query string, so a reload (or a shared link) opens
 * the same tab / record. Setting undefined removes it. `clears` lists params
 * that belong to the old value (e.g. the sub-tab of the record being closed).
 */
export function useUrlParam(key: string, clears?: string[]) {
  const value = useSearchParams().get(key) ?? undefined;
  const clearKeys = clears?.join(",");

  const setValue = useCallback(
    (next?: string) => {
      // Read the live URL: several params can change in one event. Next keeps
      // useSearchParams in sync with replaceState.
      const params = new URLSearchParams(window.location.search);
      clearKeys?.split(",").forEach((k) => params.delete(k));
      if (next) params.set(key, next);
      else params.delete(key);
      const query = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    },
    [key, clearKeys]
  );

  return [value, setValue] as const;
}

/** `useUrlParam` for a fixed set of tabs; unknown values fall back to the first. */
export function useUrlTab<T extends string>(key: string, tabs: readonly T[]) {
  const [value, setValue] = useUrlParam(key);
  const tab = tabs.find((t) => t === value) ?? tabs[0];
  // The first tab is the default, so it needs no param.
  const setTab = useCallback(
    (next: T) => setValue(next === tabs[0] ? undefined : next),
    [setValue, tabs]
  );
  return [tab, setTab] as const;
}
