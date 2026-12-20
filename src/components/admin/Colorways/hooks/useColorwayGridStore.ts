"use client";

import { moveIds, withComment } from "@/src/components/admin/StyleWorkspace/Specification/Bom/utils/bomUtils";
import { ICellComment } from "@/src/types/common/cellComment";
import { createLocalStore } from "@/src/utils/createLocalStore";

/**
 * Grid-only extras the colorway API doesn't keep yet: the row order the
 * user dragged and the cell comments. Kept in this browser until it does.
 */
interface ColorwayGridState {
  /** Colorway ids in the dragged order; ids not listed keep the API order. */
  order: string[];
  /** Colorway id → column key → comment. */
  comments: Record<string, Record<string, ICellComment>>;
}

const store = createLocalStore<ColorwayGridState>("colorway-grid.v1", { order: [], comments: {} });

export const useColorwayGridStore = store.useStore;

/** Rows of one page in the saved order (unknown ids stay where the API put them). */
export const sortByOrder = <T extends { id: string }>(rows: T[], order: string[]) => {
  const rank = new Map(order.map((id, i) => [id, i]));
  return rows
    .map((row, i) => ({ row, i }))
    .sort((a, b) => {
      const ra = rank.get(a.row.id);
      const rb = rank.get(b.row.id);
      if (ra === undefined || rb === undefined) return a.i - b.i;
      return ra - rb;
    })
    .map((x) => x.row);
};

export const colorwayGridActions = {
  /** Drag on the visible page: that page's order goes first in the saved list. */
  move: (pageRows: { id: string }[], ids: string[], targetId: string, after: boolean) =>
    store.setState((s) => {
      const page = moveIds(pageRows, ids, targetId, after).map((r) => r.id);
      return { ...s, order: [...page, ...s.order.filter((id) => !page.includes(id))] };
    }),
  setComment: (id: string, key: string, comment: ICellComment | null) =>
    store.setState((s) => {
      const next = withComment(s.comments[id], key, comment);
      const comments = { ...s.comments };
      if (Object.keys(next).length) comments[id] = next;
      else delete comments[id];
      return { ...s, comments };
    }),
};
