"use client";

import { ChatSender, IChatMessage, IConversation } from "@/src/types/chat";
import { createLocalStore, newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { SEED_CONVERSATIONS } from "../data/mockConversations";

const store = createLocalStore<{ conversations: IConversation[] }>("supportChat.v1", {
  conversations: SEED_CONVERSATIONS,
});

export const useConversations = () => store.useStore().conversations;

export const BOT_ACK = "Thanks! A team member will reply here shortly.";

const message = (from: ChatSender, text: string, author?: string): IChatMessage => ({
  id: newLocalId("msg"),
  from,
  text,
  author,
  createdAt: nowIso(),
});

export const chatActions = {
  /** New conversation for a storefront visitor; returns its id. */
  start: (customerName: string, customerEmail: string) => {
    const id = newLocalId("conv");
    store.setState((s) => ({
      conversations: [
        {
          id,
          customerName,
          customerEmail,
          status: "open",
          messages: [],
          unreadForAdmin: 0,
          unreadForCustomer: 0,
          updatedAt: nowIso(),
        },
        ...s.conversations,
      ],
    }));
    return id;
  },

  /**
   * Customer message. The first one gets an automatic assistant reply until
   * someone from the team has answered. A closed conversation reopens.
   */
  sendFromCustomer: (id: string, text: string) =>
    store.setState((s) => {
      const conv = s.conversations.find((c) => c.id === id);
      if (!conv) return s;
      const answered = conv.messages.some((m) => m.from === "admin");
      const acked = conv.messages.some((m) => m.from === "bot" && m.text === BOT_ACK);
      const added = [message("customer", text), ...(answered || acked ? [] : [message("bot", BOT_ACK)])];
      return {
        conversations: patchById(s.conversations, id, {
          messages: [...conv.messages, ...added],
          unreadForAdmin: conv.unreadForAdmin + 1,
          status: "open",
          updatedAt: nowIso(),
        }),
      };
    }),

  sendFromAdmin: (id: string, text: string, author: string) =>
    store.setState((s) => {
      const conv = s.conversations.find((c) => c.id === id);
      if (!conv) return s;
      return {
        conversations: patchById(s.conversations, id, {
          messages: [...conv.messages, message("admin", text, author)],
          unreadForCustomer: conv.unreadForCustomer + 1,
          unreadForAdmin: 0,
          updatedAt: nowIso(),
        }),
      };
    }),

  markReadByAdmin: (id: string) =>
    store.setState((s) => {
      const conv = s.conversations.find((c) => c.id === id);
      if (!conv?.unreadForAdmin) return s;
      return { conversations: patchById(s.conversations, id, { unreadForAdmin: 0 }) };
    }),

  markReadByCustomer: (id: string) =>
    store.setState((s) => {
      const conv = s.conversations.find((c) => c.id === id);
      if (!conv?.unreadForCustomer) return s;
      return { conversations: patchById(s.conversations, id, { unreadForCustomer: 0 }) };
    }),

  setStatus: (id: string, status: IConversation["status"]) =>
    store.setState((s) => ({ conversations: patchById(s.conversations, id, { status, updatedAt: nowIso() }) })),

  remove: (id: string) =>
    store.setState((s) => ({ conversations: s.conversations.filter((c) => c.id !== id) })),
};
