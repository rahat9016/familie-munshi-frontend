"use client";

import { useNotificationSound } from "@/src/hooks/useNotificationSound";
import { useStompSubscription } from "@/src/hooks/useStompSubscription";
import { INotification } from "@/src/types/notification";
import { hasItem, prependItem } from "@/src/utils/infiniteCache";
import { useQueryClient } from "@tanstack/react-query";
import {
  LIST_QUERY_KEY,
  NotificationListCache,
  NOTIFICATIONS_QUERY_KEY,
  UNREAD_COUNT_QUERY_KEY,
  UnreadCountCache,
  updateUnreadCount,
} from "../utils/notificationData";

/** Realtime notifications for as long as the component is mounted. */
export function useNotificationSocket() {
  const queryClient = useQueryClient();
  const playSound = useNotificationSound();

  const refetch = () =>
    void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });

  useStompSubscription<INotification>({
    destination: "/user/queue/notifications",
    identity: "staff",
    onMessage: (n) => {
      const isKnown = queryClient
        .getQueriesData<NotificationListCache>({ queryKey: LIST_QUERY_KEY })
        .some(([, cache]) => hasItem(cache, n.id));
      if (!isKnown) {
        playSound();
        queryClient.setQueriesData<NotificationListCache>({ queryKey: LIST_QUERY_KEY }, (c) =>
          prependItem(c, n)
        );
        queryClient.setQueryData<UnreadCountCache>(UNREAD_COUNT_QUERY_KEY, (c) =>
          updateUnreadCount(c, (count) => count + 1)
        );
      }
      // A request already in flight could overwrite the change above.
      refetch();
    },
    onSync: refetch,
  });
}
