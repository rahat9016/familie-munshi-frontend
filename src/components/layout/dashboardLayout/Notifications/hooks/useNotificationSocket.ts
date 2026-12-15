"use client";

import { getWebSocketUrl } from "@/src/config/envConfig";
import { LOGOUT_EVENT } from "@/src/helpers/auth/session";
import { getValidAccessToken } from "@/src/helpers/axios/axiosInstance";
import { INotification } from "@/src/types/notification";
import { Client, ReconnectionTimeMode } from "@stomp/stompjs";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  hasNotification,
  LIST_QUERY_KEY,
  NotificationListCache,
  NOTIFICATIONS_QUERY_KEY,
  prependNotification,
  UNREAD_COUNT_QUERY_KEY,
  UnreadCountCache,
  updateUnreadCount,
} from "../utils/notificationData";

const NOTIFICATIONS_DESTINATION = "/user/queue/notifications";
const RECONNECT_DELAY_MS = 2_000;
const MAX_RECONNECT_DELAY_MS = 60_000;

/**
 * Realtime notifications (STOMP) for as long as the component is mounted.
 * The server closes the socket when the access token expires; the client then
 * reconnects, and `beforeConnect` refreshes the token first.
 */
export function useNotificationSocket() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const refetch = () =>
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });

    const onNotification = (n: INotification) => {
      const isKnown = queryClient
        .getQueriesData<NotificationListCache>({ queryKey: LIST_QUERY_KEY })
        .some(([, cache]) => hasNotification(cache, n.id));
      if (!isKnown) {
        queryClient.setQueriesData<NotificationListCache>({ queryKey: LIST_QUERY_KEY }, (c) =>
          prependNotification(c, n)
        );
        queryClient.setQueryData<UnreadCountCache>(UNREAD_COUNT_QUERY_KEY, (c) =>
          updateUnreadCount(c, (count) => count + 1)
        );
      }
      // A request already in flight could overwrite the change above.
      refetch();
    };

    const client = new Client({
      brokerURL: getWebSocketUrl(),
      reconnectDelay: RECONNECT_DELAY_MS,
      maxReconnectDelay: MAX_RECONNECT_DELAY_MS,
      reconnectTimeMode: ReconnectionTimeMode.EXPONENTIAL,
      beforeConnect: async (c) => {
        try {
          const token = await getValidAccessToken();
          if (token) c.connectHeaders = { Authorization: `Bearer ${token}` };
          else void c.deactivate(); // session is gone
        } catch {
          // Refresh failed (maybe offline): this attempt is rejected and the
          // next one tries again. Ending the session is left to axios.
          c.connectHeaders = {};
        }
      },
      onConnect: () => {
        client.subscribe(NOTIFICATIONS_DESTINATION, (message) => {
          try {
            onNotification(JSON.parse(message.body) as INotification);
          } catch {
            console.error("Ignored a malformed notification message");
          }
        });
        // Anything sent while disconnected is not replayed.
        refetch();
      },
      // Token rejected before its expiry → a REST call makes axios refresh it.
      onStompError: refetch,
    });

    // Forced: otherwise the socket stays open until the server acknowledges.
    const disconnect = () => void client.deactivate({ force: true });

    client.activate();
    window.addEventListener(LOGOUT_EVENT, disconnect);
    return () => {
      window.removeEventListener(LOGOUT_EVENT, disconnect);
      disconnect();
    };
  }, [queryClient]);
}
