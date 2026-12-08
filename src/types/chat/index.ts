/**
 * Customer support chat: the storefront "Shopping Consultant" assistant and
 * the admin Chat inbox share these shapes. Local until a chat API exists.
 */
export type ChatSender = "customer" | "admin" | "bot";

export interface IChatMessage {
  id: string;
  from: ChatSender;
  text: string;
  /** Admin who replied, e.g. "Md Shah Miran Munshi". */
  author?: string;
  createdAt: string;
}

export type ConversationStatus = "open" | "closed";

export interface IConversation {
  id: string;
  customerName: string;
  customerEmail: string;
  status: ConversationStatus;
  messages: IChatMessage[];
  /** Customer messages the admin hasn't opened yet. */
  unreadForAdmin: number;
  /** Admin replies the customer hasn't seen yet. */
  unreadForCustomer: number;
  updatedAt: string;
}
