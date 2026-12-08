"use client";

import { INotification } from "@/src/types/notification";
import { createLocalStore, newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { SEED_NOTIFICATIONS } from "../data/mockNotifications";

const MAX = 50;

const store = createLocalStore<{ items: INotification[] }>("notifications.v1", {
  items: SEED_NOTIFICATIONS,
});

export const useNotifications = () => store.useStore().items;

/**
 * Raise a header notification from anywhere in the admin, e.g.
 * `notify({ title: "Material created", message: code, source: "Material" })`.
 */
export const notify = (data: Omit<INotification, "id" | "read" | "createdAt" | "kind"> & { kind?: INotification["kind"] }) =>
  store.setState((s) => ({
    items: [
      { ...data, kind: data.kind ?? "info", id: newLocalId("ntf"), read: false, createdAt: nowIso() } satisfies INotification,
      ...s.items,
    ].slice(0, MAX),
  }));

export const notificationActions = {
  markRead: (id: string) =>
    store.setState((s) => ({ items: s.items.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
  markAllRead: () => store.setState((s) => ({ items: s.items.map((n) => ({ ...n, read: true })) })),
  remove: (id: string) => store.setState((s) => ({ items: s.items.filter((n) => n.id !== id) })),
  clearAll: () => store.setState(() => ({ items: [] })),
};
