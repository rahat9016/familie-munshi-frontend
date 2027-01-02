"use client";

import {
  IBoxItem,
  IBranchBox,
  IStockMove,
  skuStockKey,
  STOCK_MOVE_SIGN,
  StockMoveReason,
} from "@/src/types/branchBox";
import { createLocalStore, newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { useMemo } from "react";

/**
 * Branch Boxes and the pieces in them. Local until the stock API exists:
 * swap these actions for API mutations, the pages only use hooks + actions.
 */
interface BoxState {
  boxes: IBranchBox[];
  moves: IStockMove[];
}

const store = createLocalStore<BoxState>("branchBoxes.v1", { boxes: [], moves: [] });

export const useBranchBoxes = (branchId: string) => {
  const { boxes } = store.useStore();
  return useMemo(() => boxes.filter((b) => b.branchId === branchId), [boxes, branchId]);
};

export const useBoxMoves = (boxId?: string) => {
  const { moves } = store.useStore();
  return useMemo(() => (boxId ? moves.filter((m) => m.boxId === boxId) : []), [moves, boxId]);
};

/** Pieces of one style in every branch's Boxes, by `skuStockKey`. */
export const useStoreQtyOf = (articleId: string): Record<string, number> => {
  const { boxes } = store.useStore();
  return useMemo(() => {
    const total: Record<string, number> = {};
    boxes.forEach((b) =>
      b.items
        .filter((i) => i.articleId === articleId)
        .forEach((i) => {
          const key = skuStockKey(i);
          total[key] = (total[key] ?? 0) + i.qty;
        })
    );
    return total;
  }, [boxes, articleId]);
};

export const boxPieces = (box: IBranchBox) => box.items.reduce((sum, i) => sum + i.qty, 0);

/** Pieces of a style still stored anywhere (0 = nothing left in any Box). */
export const storedPiecesOf = (articleId: string) =>
  store
    .getState()
    .boxes.flatMap((b) => b.items)
    .filter((i) => i.articleId === articleId)
    .reduce((sum, i) => sum + i.qty, 0);

export const createBox = (box: Omit<IBranchBox, "id" | "items" | "createdAt">) =>
  store.setState((s) => ({
    ...s,
    boxes: [...s.boxes, { ...box, id: newLocalId("box"), items: [], createdAt: nowIso() }],
  }));

export const updateBox = (id: string, patch: Pick<IBranchBox, "code" | "name" | "note">) =>
  store.setState((s) => ({ ...s, boxes: s.boxes.map((b) => (b.id === id ? { ...b, ...patch } : b)) }));

/** Only an empty Box can be deleted; its history goes with it. */
export const deleteBox = (id: string): string | undefined => {
  const box = store.getState().boxes.find((b) => b.id === id);
  if (box && boxPieces(box) > 0) return `${box.code} still holds ${boxPieces(box)} piece(s) — take them out first.`;
  store.setState((s) => ({ boxes: s.boxes.filter((b) => b.id !== id), moves: s.moves.filter((m) => m.boxId !== id) }));
};

export interface StockMoveInput {
  boxId: string;
  articleId: string;
  colorway: string;
  size: string;
  /** Pieces, always positive; the reason decides in or out. */
  qty: number;
  reason: StockMoveReason;
  reference: string;
  by: string;
}

const withQty = (items: IBoxItem[], sku: Omit<IBoxItem, "qty">, delta: number) => {
  const key = skuStockKey(sku);
  const found = items.some((i) => skuStockKey(i) === key);
  const next = found
    ? items.map((i) => (skuStockKey(i) === key ? { ...i, qty: i.qty + delta } : i))
    : [...items, { ...sku, qty: delta }];
  return next.filter((i) => i.qty > 0);
};

/** Puts pieces in or takes them out of a Box. Returns an error text when it can't. */
export const moveStock = ({ boxId, qty, reason, reference, by, ...sku }: StockMoveInput): string | undefined => {
  const box = store.getState().boxes.find((b) => b.id === boxId);
  if (!box) return "Box not found.";
  if (!(qty > 0)) return "Quantity must be more than 0.";
  const delta = STOCK_MOVE_SIGN[reason] * qty;
  const have = box.items.find((i) => skuStockKey(i) === skuStockKey(sku))?.qty ?? 0;
  if (have + delta < 0) return `${box.code} has only ${have} piece(s) of ${sku.articleId} ${sku.colorway} / ${sku.size}.`;

  const move: IStockMove = { id: newLocalId("mv"), boxId, branchId: box.branchId, ...sku, qty: delta, reason, reference, at: nowIso(), by };
  store.setState((s) => ({
    boxes: s.boxes.map((b) => (b.id === boxId ? { ...b, items: withQty(b.items, sku, delta) } : b)),
    moves: [...s.moves, move],
  }));
};

/**
 * Delivery of an order line: takes the pieces from whichever Boxes hold them
 * (fullest first). Returns how many could not be found in any Box.
 */
export const deliverFromBoxes = (sku: Omit<IBoxItem, "qty">, qty: number, reference: string, by: string) => {
  let left = qty;
  const holders = store
    .getState()
    .boxes.map((b) => ({ b, have: b.items.find((i) => skuStockKey(i) === skuStockKey(sku))?.qty ?? 0 }))
    .filter((x) => x.have > 0)
    .sort((x, y) => y.have - x.have);
  for (const { b, have } of holders) {
    if (!left) break;
    const take = Math.min(have, left);
    moveStock({ boxId: b.id, ...sku, qty: take, reason: "DELIVERY", reference, by });
    left -= take;
  }
  return left;
};

// ── Branch Portfolio lines (review 31.12.2026) ─────────────────────────

/** Every Box of every branch (the portfolio looks SKUs up across lines). */
export const useAllBoxes = () => store.useStore().boxes;
export const getAllBoxes = () => store.getState().boxes;

/** Adds several Boxes at once (a new column of a line: a, b, c, d). */
export const createBoxes = (boxes: Omit<IBranchBox, "id" | "items" | "createdAt">[]) =>
  store.setState((s) => ({
    ...s,
    boxes: [...s.boxes, ...boxes.map((b) => ({ ...b, id: newLocalId("box"), items: [], createdAt: nowIso() }))],
  }));

/** "Refresh": empties the Boxes; what was in them is logged as taken out. */
export const emptyBoxes = (ids: string[], by: string) =>
  store.setState((s) => {
    const at = nowIso();
    const moves: IStockMove[] = s.boxes
      .filter((b) => ids.includes(b.id))
      .flatMap((b) =>
        b.items.map((i) => ({
          id: newLocalId("mv"),
          boxId: b.id,
          branchId: b.branchId,
          articleId: i.articleId,
          colorway: i.colorway,
          size: i.size,
          qty: -i.qty,
          reason: "TAKE_OUT" as const,
          reference: "Refresh",
          at,
          by,
        }))
      );
    return {
      boxes: s.boxes.map((b) => (ids.includes(b.id) ? { ...b, items: [] } : b)),
      moves: [...s.moves, ...moves],
    };
  });

/** Deletes Boxes only when every one of them is empty. Returns an error text otherwise. */
export const deleteBoxes = (ids: string[]): string | undefined => {
  const full = store.getState().boxes.filter((b) => ids.includes(b.id) && boxPieces(b) > 0);
  if (full.length) return `${full.map((b) => b.code).join(", ")} still hold pieces — Refresh first.`;
  store.setState((s) => ({ boxes: s.boxes.filter((b) => !ids.includes(b.id)), moves: s.moves.filter((m) => !ids.includes(m.boxId)) }));
};
