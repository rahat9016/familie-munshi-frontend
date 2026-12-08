"use client";

import { useEffect, useState } from "react";

interface GridLayout {
  /** Column keys in display order. */
  order: string[];
  /** Pixel width per column key. */
  widths: Record<string, number>;
}

const STORAGE_KEY = "materials.grid-layout.v1";

const read = (): Partial<GridLayout> => {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
};

/**
 * Column order ("Re-arrange") and widths (drag the header border), kept per
 * browser. New columns added later are appended; removed ones are dropped.
 */
export function useGridLayout(columns: { key: string; width: number }[]) {
  const defaults: GridLayout = {
    order: columns.map((c) => c.key),
    widths: Object.fromEntries(columns.map((c) => [c.key, c.width])),
  };
  const [layout, setLayout] = useState<GridLayout>(defaults);
  const [loaded, setLoaded] = useState(false);

  // Read after mount so server and first client render match.
  useEffect(() => {
    const saved = read();
    const keys = columns.map((c) => c.key);
    const order = (saved.order ?? []).filter((k) => keys.includes(k));
     
    setLayout({
      order: [...order, ...keys.filter((k) => !order.includes(k))],
      widths: { ...defaults.widths, ...saved.widths },
    });
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
    } catch {
      /* storage full or blocked — layout just isn't remembered */
    }
  }, [layout, loaded]);

  return {
    order: layout.order,
    widths: layout.widths,
    setOrder: (order: string[]) => setLayout((l) => ({ ...l, order })),
    setWidth: (key: string, width: number) =>
      setLayout((l) => ({ ...l, widths: { ...l.widths, [key]: Math.max(60, Math.round(width)) } })),
    reset: () => setLayout(defaults),
  };
}
