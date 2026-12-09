"use client";

import { createLocalStore } from "@/src/utils/createLocalStore";

/** Saved column order per table ("samples" → ["name", "type", …]), per browser. */
const store = createLocalStore<Record<string, string[]>>(
  "comment-grid.column-order.v1",
  {}
);

/**
 * Column order for a CommentGrid. Columns added later are appended; removed
 * ones are dropped.
 */
export function useColumnOrder(table: string, keys: string[]) {
  const saved = store.useStore()[table] ?? [];
  const kept = saved.filter((k) => keys.includes(k));
  const order = [...kept, ...keys.filter((k) => !kept.includes(k))];

  const setOrder = (next: string[]) =>
    store.setState((s) => ({ ...s, [table]: next }));

  return {
    order,
    setOrder,
    reset: () => setOrder([]),
    move: (key: string, target: string, after: boolean) => {
      const next = order.filter((k) => k !== key);
      next.splice(next.indexOf(target) + (after ? 1 : 0), 0, key);
      setOrder(next);
    },
  };
}
