"use client";

import { syncTeamwearOrder } from "@/src/components/admin/StyleWorkspace/Sourcing/Orders/utils/customerOrderSync";
import { ITeamwearCustomer, ITeamwearOrder } from "@/src/types/teamwearOrder";
import { createLocalStore } from "@/src/utils/createLocalStore";

/**
 * Custom-Teamwear bulk orders placed in this browser, newest first, and the
 * styles that are "Free For Production" (their orders are locked).
 */
const store = createLocalStore<{ orders: ITeamwearOrder[]; inProduction?: string[] }>("teamwearOrders.v1", { orders: [], inProduction: [] });

export const useTeamwearOrders = () => store.useStore().orders;

const NONE: string[] = [];
/** Style numbers already in production. */
export const useStylesInProduction = () => store.useStore().inProduction ?? NONE;

/** Admin: the style reached (or left) "Free For Production". */
export const setStyleInProduction = (articleId: string, on: boolean) => {
  const list = store.getState().inProduction ?? [];
  if (list.includes(articleId) === on) return;
  store.setState((s) => ({
    ...s,
    inProduction: on ? [...list, articleId] : list.filter((id) => id !== articleId),
  }));
};

/** Is any style of the order in production? Then it can't be cancelled or reduced. */
export const isOrderLocked = (order: ITeamwearOrder, inProduction: string[]) =>
  order.lines.some((l) => inProduction.includes(l.articleId));

const stylesOf = (order: ITeamwearOrder) => order.lines.map((l) => l.articleId);

const save = (next: ITeamwearOrder, before?: ITeamwearOrder) => {
  store.setState((s) => ({
    ...s,
    orders: before ? s.orders.map((o) => (o.number === next.number ? next : o)) : [next, ...s.orders],
  }));
  // Each style's Supplier PO follows the order (Sourcing → Orders, SKUs Total Order Qty).
  return syncTeamwearOrder(next, [...stylesOf(next), ...(before ? stylesOf(before) : [])]);
};

export const placeTeamwearOrder = (order: ITeamwearOrder) => save(order);

const find = (number: string) => store.getState().orders.find((o) => o.number === number);

/** Customer cancels the order: its Supplier POs turn red until the team deletes them. */
export const cancelTeamwearOrder = (number: string) => {
  const before = find(number);
  if (!before || before.status === "CANCELLED") return Promise.resolve();
  if (isOrderLocked(before, store.getState().inProduction ?? [])) return Promise.reject(new Error("In production"));
  return save({ ...before, status: "CANCELLED" }, before);
};

/** The only change once the order is in production: where it goes. */
export const updateTeamwearDelivery = (number: string, delivery: Pick<ITeamwearCustomer, "recipientAddress" | "warehouseLocation">) => {
  const before = find(number);
  if (!before) return Promise.resolve();
  return save({ ...before, customer: { ...before.customer, ...delivery } }, before);
};

export const newTeamwearOrderNumber = () => `TW-${Date.now().toString(36).toUpperCase()}`;
