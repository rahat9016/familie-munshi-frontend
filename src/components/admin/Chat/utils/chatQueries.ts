import { STAFF_CHATS_ENDPOINT } from "@/src/components/shared/SupportChat/utils/chatData";
import { IStaffConversation } from "@/src/types/chat";

/** Prefix of the conversation list and of single conversations. */
export const STAFF_CHATS_QUERY_KEY = "chat-staff";

export const staffChatEndpoint = (id: string) => `${STAFF_CHATS_ENDPOINT}/${id}`;

export const isWaiting = (c: IStaffConversation) =>
  c.status === "OPEN" && c.lastSender === "VISITOR";

/** Second line in the list; the API sends no message preview. */
export const statusText = (c: IStaffConversation) =>
  c.status === "CLOSED" ? "Closed" : isWaiting(c) ? "Waiting for a reply" : "Replied";

/** Guests are all called "Guest", so part of the id tells them apart. */
export const visitorLabel = (c: IStaffConversation) =>
  c.guest && (!c.name || c.name === "Guest") ? `Guest ${c.id.slice(0, 4).toUpperCase()}` : c.name;
