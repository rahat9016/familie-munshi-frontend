"use client";

import { createLocalStore } from "@/src/utils/createLocalStore";

/** A guest proves ownership of the chat with the token from its start. */
export interface GuestChat {
  conversationId: string;
  chatToken: string;
}

interface ChatStorage {
  guest: GuestChat | null;
  /** Conversation id → time of the newest message this browser has shown. */
  seen: Record<string, string>;
}

const store = createLocalStore<ChatStorage>("supportChat.v2", { guest: null, seen: {} });

export const useChatStorage = store.useStore;

export const chatStorage = {
  setGuest: (guest: GuestChat | null) => store.setState((s) => ({ ...s, guest })),
  markSeen: (conversationId: string, at: string) =>
    store.setState((s) => ({ ...s, seen: { ...s.seen, [conversationId]: at } })),
};
