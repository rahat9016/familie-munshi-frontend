import { INotification, IUnreadCount } from "@/src/types/notification";
import { getRequiredPermissions, hasAnyPermission } from "@/src/utils/getMenuItems";
import { InfiniteListCache } from "@/src/utils/infiniteCache";
import { formatDistanceToNow } from "date-fns";

export const NOTIFICATIONS_ENDPOINT = "/notifications";
export const UNREAD_COUNT_ENDPOINT = `${NOTIFICATIONS_ENDPOINT}/unread-count`;
export const READ_ALL_ENDPOINT = `${NOTIFICATIONS_ENDPOINT}/read-all`;
export const readEndpoint = (id: string) => `${NOTIFICATIONS_ENDPOINT}/${id}/read`;

export const NOTIFICATIONS_QUERY_KEY = ["notifications"];
export const LIST_QUERY_KEY = [...NOTIFICATIONS_QUERY_KEY, "list"];
export const UNREAD_COUNT_QUERY_KEY = [...NOTIFICATIONS_QUERY_KEY, "unread-count"];

/** Cache shapes written by useInfiniteGet / useGet. */
export type NotificationListCache = InfiniteListCache<INotification>;
export type UnreadCountCache = { data: IUnreadCount };

/** Mark one notification read, or all of them when `id` is omitted. */
export const markReadInList = (cache: NotificationListCache | undefined, id?: string) =>
  cache && {
    ...cache,
    pages: cache.pages.map((p) => ({
      ...p,
      data: (p.data ?? []).map((n) =>
        !n.read && (!id || n.id === id) ? { ...n, read: true, readAt: new Date().toISOString() } : n
      ),
    })),
  };

export const updateUnreadCount = (
  cache: UnreadCountCache | undefined,
  update: (count: number) => number
) =>
  cache && {
    ...cache,
    data: { ...cache.data, unreadCount: Math.max(0, update(cache.data?.unreadCount ?? 0)) },
  };

const toHref = ({ type, referenceId }: INotification): string | undefined => {
  switch (type) {
    case "BRANCH_CREATED":
      return `/admin/branches${referenceId ? `?view=${referenceId}` : ""}`;
    case "USER_CREATED":
      return `/admin/user-management/users${referenceId ? `?view=${referenceId}` : ""}`;
    case "ORDER_PLACED":
    case "ORDER_STATUS_CHANGED":
    case "ORDER_CANCELLED":
      return `/admin/orders${referenceId ? `/${referenceId}` : ""}`;
    case "CHAT_MESSAGE":
      return `/admin/chat${referenceId ? `?c=${referenceId}` : ""}`;
    case "MESSAGE_RECEIVED":
      return "/admin/chat";
    default:
      return undefined;
  }
};

/** Page to open on click; undefined when the route guard would deny it. */
export const getNotificationHref = (n: INotification, permissions: string[]) => {
  const href = toHref(n);
  if (!href) return undefined;
  const required = getRequiredPermissions(href.split("?")[0]);
  return required && hasAnyPermission(required, new Set(permissions)) ? href : undefined;
};

/** "5 minutes ago". The API sends UTC, possibly without a zone suffix. */
export const timeAgo = (value: string) => {
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(value);
  const date = new Date(hasZone ? value : `${value}Z`);
  return Number.isNaN(date.getTime()) ? "" : formatDistanceToNow(date, { addSuffix: true });
};
