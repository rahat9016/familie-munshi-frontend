/** Admin header notifications. Local until a notification API exists. */
export const NOTIFICATION_KINDS = ["info", "success", "warning", "error"] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

export interface INotification {
  id: string;
  title: string;
  message: string;
  kind: NotificationKind;
  /** Module that raised it, e.g. "Material", "Supplier Request". */
  source: string;
  /** Page to open when the notification is clicked. */
  href?: string;
  read: boolean;
  createdAt: string;
}
