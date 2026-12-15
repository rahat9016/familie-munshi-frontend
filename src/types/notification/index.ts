/** Notifications as returned by GET /notifications and pushed over the socket. */
export type NotificationCategory = "ORDER" | "MESSAGE" | "BRANCH" | "USER";

export type NotificationType =
  | "ORDER_PLACED"
  | "ORDER_STATUS_CHANGED"
  | "ORDER_CANCELLED"
  | "MESSAGE_RECEIVED"
  | "CHAT_MESSAGE"
  | "BRANCH_CREATED"
  | "USER_CREATED";

export interface INotification {
  id: string;
  category: NotificationCategory;
  type: NotificationType;
  branchId: string | null;
  branchName: string | null;
  title: string;
  body: string | null;
  /** Related order, user, branch or chat, depending on `type`. */
  referenceId: string | null;
  /** UTC datetime. */
  createdAt: string;
  read: boolean;
  /** UTC datetime, null while unread. */
  readAt: string | null;
}

export interface IUnreadCount {
  unreadCount: number;
}
