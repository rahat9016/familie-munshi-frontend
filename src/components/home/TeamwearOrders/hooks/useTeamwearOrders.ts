"use client";

import { syncTeamwearOrder } from "@/src/components/admin/StyleWorkspace/Sourcing/Orders/utils/customerOrderSync";
import { ITeamwearOrder } from "@/src/types/teamwearOrder";
import { createLocalStore } from "@/src/utils/createLocalStore";

/** Custom-Teamwear bulk orders placed in this browser, newest first. */
const store = createLocalStore<{ orders: ITeamwearOrder[] }>("teamwearOrders.v1", { orders: [] });

export const useTeamwearOrders = () => store.useStore().orders;

const stylesOf = (order: ITeamwearOrder) => order.lines.map((l) => l.articleId);

const save = (next: ITeamwearOrder, before?: ITeamwearOrder) => {
  store.setState((s) => ({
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
  return save({ ...before, status: "CANCELLED" }, before);
};

export const newTeamwearOrderNumber = () => `TW-${Date.now().toString(36).toUpperCase()}`;
