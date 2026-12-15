"use client";

import { IStaffConversation } from "@/src/types/chat";
import { createLocalStore } from "@/src/utils/createLocalStore";

/**
 * Conversation id → time of the newest message opened here. Kept per browser,
 * because the chat API has no read state.
 */
const store = createLocalStore<{ read: Record<string, string> }>("adminChat.read.v1", { read: {} });

export const useReadChats = () => store.useStore().read;

export const markChatRead = (c: IStaffConversation) =>
  store.setState((s) => ({ read: { ...s.read, [c.id]: c.lastMessageAt } }));

/** The visitor wrote last and nobody has opened that message in this browser. */
export const isChatUnread = (c: IStaffConversation, read: Record<string, string>) =>
  c.lastSender === "VISITOR" &&
  (!read[c.id] || new Date(c.lastMessageAt) > new Date(read[c.id]));
