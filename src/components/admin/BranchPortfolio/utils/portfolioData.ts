import { IBranchBox } from "@/src/types/branchBox";
import { IBranchLine, IStowPo, IStowRow } from "@/src/types/branchPortfolio";
import { returnsOf } from "@/src/components/home/MyOrders/hooks/useShopOrders";
import { IShopOrder, IShopOrderReturn, OutboundStage } from "@/src/types/shopOrder";
import { locate } from "../hooks/usePortfolioStore";

/** Outbound tabs that move an order one step on with Done. */
export const NEXT_STAGE: Partial<Record<OutboundStage, OutboundStage>> = {
  PACKAGE: "SHIPPED",
  SHIPPED: "CENTRAL",
  CENTRAL: "TRANSPORT",
  TRANSPORT: "AWB",
  AWB: "CUSTOMER",
  CUSTOMER: "MONEY",
  MONEY: "COMPLETE",
};

export const STAGE_TITLE: Partial<Record<OutboundStage, string>> = {
  PACKAGE: "PACKAGE",
  SHIPPED: "SHIPPED",
  CENTRAL: "CENTRAL",
  TRANSPORT: "TRANSPORT",
  AWB: "AWB",
  CUSTOMER: "CUSTOMER",
  MONEY: "MONEY",
};

/** Orders of the branch; orders no Box held go to the first branch. */
export const ordersOfBranch = (orders: IShopOrder[], branchId: string, firstBranchId?: string) =>
  orders.filter((o) => (o.branchId ?? firstBranchId) === branchId);

const oldestFirst = (a: string, b: string) => a.localeCompare(b);

/** One Outbound tab: first come, first on top. */
export const inStage = (orders: IShopOrder[], stage: OutboundStage) =>
  orders.filter((o) => o.stage === stage).sort((a, b) => oldestFirst(a.stageAt, b.stageAt));

/** Package: complete orders on top (the first complete first), the rest below. */
export const packageRows = (orders: IShopOrder[]) => {
  const list = orders.filter((o) => o.stage === "PACKAGE");
  const done = list.filter((o) => o.collectedAt).sort((a, b) => oldestFirst(a.collectedAt!, b.collectedAt!));
  const open = list.filter((o) => !o.collectedAt).sort((a, b) => oldestFirst(a.stageAt, b.stageAt));
  return [...done, ...open];
};

/** One return of an order, as a Return / Cost / Stow / Pay Back row. */
export interface ReturnRef {
  order: IShopOrder;
  ret: IShopOrderReturn;
}

/** Order number of a return; a second return of the same order shows as ORD-…/2. */
export const returnLabel = ({ order, ret }: ReturnRef) => {
  const all = returnsOf(order);
  return all.length > 1 ? `${order.orderNumber}/${all.indexOf(ret) + 1}` : order.orderNumber;
};

export const returnKey = ({ order, ret }: ReturnRef) => `${order.id}:${ret.id}`;

const returnsIn = (orders: IShopOrder[], stage: IShopOrderReturn["stage"]): ReturnRef[] =>
  orders.flatMap((order) => returnsOf(order).filter((r) => r.stage === stage).map((ret) => ({ order, ret })));

export const inReturn = (orders: IShopOrder[], stage: "RETURN" | "COST" | "PAYBACK") =>
  // Pay Back keeps every order: the newest on top.
  returnsIn(orders, stage).sort((a, b) => (stage === "PAYBACK" ? -1 : 1) * oldestFirst(a.ret.stageAt, b.ret.stageAt));

/** Stow: received POs and returned orders (after COST), first come on top. */
export const stowRows = (pos: IStowPo[], orders: IShopOrder[]): IStowRow[] =>
  [
    ...pos.map((p) => ({ key: p.id, kind: "PO" as const, label: p.label, qty: p.qty, working: p.working, at: p.at, refId: p.id })),
    ...returnsIn(orders, "STOW").map((ref) => ({
      key: returnKey(ref),
      kind: "RETURN" as const,
      label: returnLabel(ref),
      qty: ref.ret.qty,
      working: !!ref.ret.working,
      at: ref.ret.stageAt,
      refId: ref.order.id,
      retId: ref.ret.id,
    })),
  ].sort((a, b) => oldestFirst(a.at, b.at));

/** Location & Product details: one card per Box an item came out of (uncollected pieces have no Box yet). */
export const orderPicks = (order: IShopOrder) =>
  order.lines.flatMap((line, index) => {
    const from = line.from ?? [];
    const rest = line.qty - from.reduce((s, f) => s + f.qty, 0);
    return [
      ...from.map((f, n) => ({ key: `${index}-${n}`, line, box: f.box, qty: f.qty })),
      ...(rest > 0 ? [{ key: `${index}-rest`, line, box: "", qty: rest }] : []),
    ];
  });

/** An order item waiting in a line's Box. */
export interface StoredItem {
  index: number;
  box: IBranchBox;
}

export interface LineOrder {
  order: IShopOrder;
  items: StoredItem[];
}

/**
 * Store chart: per line, the orders with pieces still to collect from its
 * Boxes (first come first). An item is looked for in the branch's line Boxes.
 */
export const storeChart = (orders: IShopOrder[], lines: IBranchLine[], boxes: IBranchBox[]) => {
  const lineBoxes = boxes.filter((b) => b.slot && lines.some((l) => l.id === b.slot?.lineId));
  const chart: Record<string, LineOrder[]> = Object.fromEntries(lines.map((l) => [l.id, []]));
  orders
    .filter((o) => o.stage === "STORE" || o.stage === "PACKAGE")
    .sort((a, b) => oldestFirst(a.createdAt, b.createdAt))
    .forEach((order) => {
      const byLine: Record<string, StoredItem[]> = {};
      order.lines.forEach((line, index) => {
        const found = locate(lineBoxes, line);
        const lineId = found?.box.slot?.lineId;
        if (found && lineId) (byLine[lineId] ??= []).push({ index, box: found.box });
      });
      Object.entries(byLine).forEach(([lineId, items]) => chart[lineId]?.push({ order, items }));
    });
  return chart;
};

/** Two digits, like the review's tabs (01, 05, 16). */
export const twoDigits = (n: number) => String(n).padStart(2, "0");

export const customerAddress = (o: IShopOrder) => {
  const a = o.shippingAddress;
  return [
    `${a.firstName} ${a.lastName}`.trim(),
    a.addressLine1,
    a.addressLine2,
    [a.postalCode, a.city].filter(Boolean).join(" "),
    a.division,
    a.phone,
  ].filter((l): l is string => !!l);
};
