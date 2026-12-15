/** Website chat between a visitor (guest or logged in) and platform staff. */
export type ChatSenderType = "VISITOR" | "STAFF";
export type ChatStatus = "OPEN" | "CLOSED";

/** Same shape over REST and /user/queue/chat. */
export interface IChatMessage {
  id: string;
  conversationId: string;
  senderType: ChatSenderType;
  senderName: string;
  /** Plain text, never HTML. */
  body: string;
  createdAt: string;
}

/** Conversation as its visitor sees it. */
export interface IVisitorConversation {
  id: string;
  status: ChatStatus;
  /** VISITOR = waiting for a staff reply. */
  lastSender: ChatSenderType;
  lastMessageAt: string;
  createdAt: string;
}

/** Conversation as staff see it, with the visitor's contact data. */
export interface IStaffConversation extends IVisitorConversation {
  guest: boolean;
  userId: string | null;
  /** "Guest" for every guest, see `visitorLabel`. */
  name: string;
  email: string | null;
  phone: string | null;
  ipAddress: string | null;
  userAgent: string | null;
}

/** POST /chat/conversations */
export interface IStartedChat {
  conversation: IVisitorConversation;
  message: IChatMessage;
  /** Guests only, returned once. */
  chatToken: string | null;
}
