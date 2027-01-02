"use client";

import { createBoxes, deleteBoxes, emptyBoxes, getAllBoxes, moveStock } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import { getShopOrder, updateShopOrder, withStatus } from "@/src/components/home/MyOrders/hooks/useShopOrders";
import { IBranchBox, LINE_ROWS, LineSide, skuStockKey } from "@/src/types/branchBox";
import { IBranchLine, IReceivedPo, IStowPo } from "@/src/types/branchPortfolio";
import { OrderStatus } from "@/src/types/ecommerce/order";
import { IShopOrderLine } from "@/src/types/shopOrder";
import { createLocalStore, newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { useMemo } from "react";

/**
 * Branch Portfolio data of this browser (lines, received POs, Stow). Local
 * until the warehouse API exists, like the Boxes it builds on.
 */
interface PortfolioState {
  lines: IBranchLine[];
  received: IReceivedPo[];
  stow: IStowPo[];
}

const store = createLocalStore<PortfolioState>("branchPortfolio.v1", { lines: [], received: [], stow: [] });

const byBranch = <T extends { branchId: string }>(list: T[], branchId: string) => list.filter((x) => x.branchId === branchId);

export const usePortfolio = (branchId: string) => {
  const s = store.useStore();
  return useMemo(
    () => ({ lines: byBranch(s.lines, branchId), received: byBranch(s.received, branchId), stow: byBranch(s.stow, branchId) }),
    [s, branchId]
  );
};

/** A, B … Z, AA, AB … */
export const lineName = (index: number): string =>
  (index >= 26 ? lineName(Math.floor(index / 26) - 1) : "") + String.fromCharCode(65 + (index % 26));

/** Box names start with the branch name, without spaces (BD01ARa001). */
const namePart = (branchName: string) => branchName.replace(/\s+/g, "");

export const addLine = (branchId: string, branchName: string) =>
  store.setState((s) => {
    const used = byBranch(s.lines, branchId).map((l) => l.name);
    let i = 0;
    while (used.includes(lineName(i))) i++;
    const line: IBranchLine = { id: newLocalId("line"), branchId, branchName: namePart(branchName), name: lineName(i), createdAt: nowIso() };
    return { ...s, lines: [...s.lines, line] };
  });

/** Every branch starts with line A. */
export const ensureFirstLine = (branchId: string, branchName: string) => {
  if (!branchName || store.getState().lines.some((l) => l.branchId === branchId)) return;
  addLine(branchId, branchName);
};

export const lineBoxes = (boxes: IBranchBox[], lineId: string) => boxes.filter((b) => b.slot?.lineId === lineId);

export const boxCode = (line: IBranchLine, side: LineSide, row: string, column: number) =>
  `${line.branchName}${line.name}${side}${row}${String(column).padStart(3, "0")}`;

/** "+": a new column of four Boxes (a, b, c, d) on one side of the line. */
export const addColumn = (line: IBranchLine, side: LineSide, by: string) => {
  const columns = lineBoxes(getAllBoxes(), line.id).filter((b) => b.slot?.side === side).map((b) => b.slot?.column ?? 0);
  const column = Math.max(0, ...columns) + 1;
  createBoxes(
    LINE_ROWS.map((row) => ({
      branchId: line.branchId,
      code: boxCode(line, side, row, column),
      name: `Line ${line.name} · ${side}${row}`,
      note: "",
      createdBy: by,
      slot: { lineId: line.id, side, row, column },
    }))
  );
};

const columnIds = (line: IBranchLine, side: LineSide, column: number) =>
  lineBoxes(getAllBoxes(), line.id)
    .filter((b) => b.slot?.side === side && b.slot.column === column)
    .map((b) => b.id);

/** Empties every Box of the column (stock goes to 0). */
export const refreshColumn = (line: IBranchLine, side: LineSide, column: number, by: string) =>
  emptyBoxes(columnIds(line, side, column), by);

/** Removes the column's Boxes; only when they are all empty. */
export const deleteColumn = (line: IBranchLine, side: LineSide, column: number) => deleteBoxes(columnIds(line, side, column));

/** Removes a line and its Boxes; only when the Boxes are empty. */
export const deleteLine = (line: IBranchLine): string | undefined => {
  const error = deleteBoxes(lineBoxes(getAllBoxes(), line.id).map((b) => b.id));
  if (error) return error;
  store.setState((s) => ({ ...s, lines: s.lines.filter((l) => l.id !== line.id) }));
};

// ── Actual TA → Stow ───────────────────────────────────────────────────

export const poLabel = (p: Pick<IReceivedPo, "articleId" | "po">) => `${p.articleId}.${p.po}`;

export const addReceived = (input: Omit<IReceivedPo, "id" | "at">) =>
  store.setState((s) => {
    const received: IReceivedPo = { ...input, id: newLocalId("ta"), at: nowIso() };
    const stow: IStowPo = {
      id: newLocalId("stow"),
      branchId: input.branchId,
      receivedId: received.id,
      label: poLabel(received),
      qty: received.qty,
      working: false,
      at: received.at,
    };
    return { ...s, received: [...s.received, received], stow: [...s.stow, stow] };
  });

/** New quantity; the PO's Stow row follows while it is still there. */
export const editReceived = (id: string, qty: number) =>
  store.setState((s) => ({
    ...s,
    received: s.received.map((r) => (r.id === id ? { ...r, qty } : r)),
    stow: s.stow.map((x) => (x.receivedId === id ? { ...x, qty } : x)),
  }));

/** Removes the PO from Actual TA (and from Stow, if it was not put away yet). */
export const deleteReceived = (id: string) =>
  store.setState((s) => ({ ...s, received: s.received.filter((r) => r.id !== id), stow: s.stow.filter((x) => x.receivedId !== id) }));

export const setStowWorking = (id: string, working: boolean) =>
  store.setState((s) => ({ ...s, stow: s.stow.map((x) => (x.id === id ? { ...x, working } : x)) }));

/** Done: the PO is put away and leaves Stow. */
export const finishStowPo = (id: string) => store.setState((s) => ({ ...s, stow: s.stow.filter((x) => x.id !== id) }));

// ── Store chart: collect order pieces ──────────────────────────────────

/** Box of the branch with the most pieces of the item's SKU (none: not in a Box). */
export const locate = (boxes: IBranchBox[], line: IShopOrderLine) => {
  if (!line.articleId || line.picked >= line.qty) return undefined;
  const key = skuStockKey(line);
  return boxes
    .map((b) => ({ box: b, have: b.items.find((i) => skuStockKey(i) === key)?.qty ?? 0 }))
    .filter((x) => x.have > 0)
    .sort((a, b) => b.have - a.have)[0];
};

/**
 * Done on a Store card: takes the item's pieces out of the Box (as many as it
 * holds). The order moves to Package; it is complete once every piece is collected.
 */
export const collectItem = (orderId: string, lineIndex: number, box: IBranchBox, by: string): string | undefined => {
  const order = getShopOrder(orderId);
  const line = order?.lines[lineIndex];
  if (!order || !line) return "Order not found.";
  const have = box.items.find((i) => skuStockKey(i) === skuStockKey(line))?.qty ?? 0;
  const take = Math.min(have, line.qty - line.picked);
  if (take <= 0) return `${box.code} holds no ${line.articleId} ${line.colorway} / ${line.size}.`;
  const error = moveStock({
    boxId: box.id,
    articleId: line.articleId,
    colorway: line.colorway,
    size: line.size,
    qty: take,
    reason: "DELIVERY",
    reference: order.orderNumber,
    by,
  });
  if (error) return error;
  updateShopOrder(orderId, (o) => {
    const lines = o.lines.map((l, i) =>
      i === lineIndex ? { ...l, picked: l.picked + take, from: [...(l.from ?? []), { box: box.code, qty: take }] } : l
    );
    const complete = lines.every((l) => l.picked >= l.qty);
    return {
      lines,
      ...(o.stage === "STORE" && { stage: "PACKAGE" as const, stageAt: nowIso(), ...withStatus(o, OrderStatus.PROCESSING) }),
      ...(complete && !o.collectedAt && { collectedAt: nowIso() }),
    };
  });
};

/** Branch names as the lines keep them (branchId → BD01), for pages without the branch list. */
export const useBranchNames = () => {
  const { lines } = store.useStore();
  return useMemo(() => Object.fromEntries(lines.map((l) => [l.branchId, l.branchName])), [lines]);
};
