"use client";

import { getAllBoxes } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import { dummyOrders } from "@/src/data/dummyOrders";
import { IOrder, OrderStatus, PaymentStatus } from "@/src/types/ecommerce/order";
import { skuStockKey } from "@/src/types/branchBox";
import { IShopOrder, IShopOrderLine, IShopOrderReturn, OutboundStage, ReturnStage } from "@/src/types/shopOrder";
import { createLocalStore, newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { useMemo } from "react";

/**
 * Orders placed in this browser's shop. Demo only, like the Golden Draw:
 * a real launch needs the order API (localStorage can be cleared or edited).
 */
const store = createLocalStore<{ orders: IShopOrder[] }>("shopOrders.v1", { orders: [] });

export const useShopOrders = () => store.useStore().orders;

/** My Orders: this browser's orders (newest first), then the sample orders. */
export const useCustomerOrders = (): IOrder[] => {
  const { orders } = store.useStore();
  return useMemo(() => [...[...orders].reverse(), ...dummyOrders], [orders]);
};

export const isShopOrder = (order?: IOrder): order is IShopOrder => !!order && "lines" in order;

/** ORD-2027-001, ORD-2027-002 … never one the sample orders use. */
const nextOrderNumber = (orders: IShopOrder[]) => {
  const year = new Date().getFullYear();
  const prefix = `ORD-${year}-`;
  const used = [...orders, ...dummyOrders]
    .map((o) => o.orderNumber)
    .filter((n) => n.startsWith(prefix))
    .map((n) => Number(n.slice(prefix.length)) || 0);
  return `${prefix}${String(Math.max(0, ...used) + 1).padStart(3, "0")}`;
};

/** Branch whose Boxes hold most of the order's pieces (unset: none hold any). */
const branchFor = (lines: IShopOrderLine[]) => {
  const pieces: Record<string, number> = {};
  getAllBoxes().forEach((b) =>
    lines.forEach((l) => {
      if (!l.articleId) return;
      const have = b.items.find((i) => skuStockKey(i) === skuStockKey(l))?.qty ?? 0;
      if (have) pieces[b.branchId] = (pieces[b.branchId] ?? 0) + Math.min(have, l.qty);
    })
  );
  return Object.entries(pieces).sort((a, b) => b[1] - a[1])[0]?.[0];
};

export type NewShopOrder = Omit<
  IOrder,
  "id" | "orderNumber" | "orderStatus" | "paymentStatus" | "createdAt" | "updatedAt" | "statusHistory"
> & { lines: IShopOrderLine[] };

/** Checkout (Cash on Delivery): saves the order; it shows in My Orders and the branch's Store chart. */
export const placeShopOrder = (input: NewShopOrder): IShopOrder => {
  const at = nowIso();
  const order: IShopOrder = {
    ...input,
    id: newLocalId("ord"),
    orderNumber: nextOrderNumber(store.getState().orders),
    orderStatus: OrderStatus.PENDING,
    paymentStatus: PaymentStatus.PENDING,
    createdAt: at,
    updatedAt: at,
    statusHistory: [{ status: OrderStatus.PENDING, date: at }],
    branchId: branchFor(input.lines),
    stage: "STORE",
    stageAt: at,
  };
  store.setState((s) => ({ orders: [...s.orders, order] }));
  return order;
};

export const getShopOrder = (id: string) => store.getState().orders.find((o) => o.id === id);

export const updateShopOrder = (id: string, update: (o: IShopOrder) => Partial<IShopOrder>) =>
  store.setState((s) => ({
    orders: s.orders.map((o) => (o.id === id ? { ...o, ...update(o), updatedAt: nowIso() } : o)),
  }));

/** Adds a status to the customer's timeline (once). */
export const withStatus = (o: IShopOrder, status: OrderStatus): Partial<IShopOrder> =>
  o.orderStatus === status
    ? {}
    : { orderStatus: status, statusHistory: [...(o.statusHistory ?? []), { status, date: nowIso() }] };

/** Order status the customer sees when the order reaches an Outbound stage. */
const STATUS_AT: Partial<Record<OutboundStage, OrderStatus>> = {
  PACKAGE: OrderStatus.PROCESSING,
  SHIPPED: OrderStatus.SHIPPED,
  MONEY: OrderStatus.DELIVERED,
};

export const moveToStage = (id: string, stage: OutboundStage) =>
  updateShopOrder(id, (o) => ({
    stage,
    stageAt: nowIso(),
    ...(STATUS_AT[stage] && !returnsOf(o).length && withStatus(o, STATUS_AT[stage])),
    // Money collected (Cash on Delivery) → paid.
    ...(stage === "COMPLETE" && { paymentStatus: PaymentStatus.PAID }),
  }));

export const saveTracking = (id: string, trackingNumber: string) =>
  updateShopOrder(id, () => ({ trackingNumber: trackingNumber.trim() || undefined }));

/** The order's returns, oldest first (orders saved before returns had items keep their one return). */
export const returnsOf = (o: IShopOrder): IShopOrderReturn[] => {
  if (o.returns) return o.returns;
  const legacy = (o as { ret?: Omit<IShopOrderReturn, "id" | "items"> }).ret;
  return legacy ? [{ ...legacy, id: "ret-1", items: [] }] : [];
};

/** Pieces of each line already returned. */
export const returnedOf = (o: IShopOrder) =>
  o.lines.map((_, index) =>
    returnsOf(o).reduce((sum, r) => sum + r.items.filter((i) => i.lineIndex === index).reduce((n, i) => n + i.qty, 0), 0)
  );

/** Pieces of each line the customer can still return (an old return without items took them all). */
export const returnableOf = (o: IShopOrder) => {
  if (returnsOf(o).some((r) => !r.items.length)) return o.lines.map(() => 0);
  const returned = returnedOf(o);
  return o.lines.map((l, i) => Math.max(0, l.qty - returned[i]));
};

export type NewShopReturn = Pick<IShopOrderReturn, "items" | "reasons" | "rentADressBack" | "qty">;

/** Customer's Return (delivered orders): goes to the branch's RETURN tab. Can repeat while pieces are left. */
export const requestReturn = (id: string, ret: NewShopReturn) =>
  updateShopOrder(id, (o) => ({
    returns: [...returnsOf(o), { ...ret, id: newLocalId("ret"), at: nowIso(), stage: "RETURN", stageAt: nowIso() }],
    returnReason: ret.reasons,
    ...withStatus(o, OrderStatus.RETURNED),
  }));

const withReturn = (o: IShopOrder, retId: string, patch: Partial<IShopOrderReturn>): Partial<IShopOrder> => ({
  returns: returnsOf(o).map((r) => (r.id === retId ? { ...r, ...patch } : r)),
});

export const moveReturn = (id: string, retId: string, stage: ReturnStage, patch: Partial<IShopOrderReturn> = {}) =>
  updateShopOrder(id, (o) => withReturn(o, retId, { ...patch, stage, stageAt: nowIso() }));

export const patchReturn = (id: string, retId: string, patch: Partial<IShopOrderReturn>) =>
  updateShopOrder(id, (o) => withReturn(o, retId, patch));

export const piecesOf = (o: IShopOrder) => o.lines.reduce((s, l) => s + l.qty, 0);
export const pickedOf = (o: IShopOrder) => o.lines.reduce((s, l) => s + l.picked, 0);
