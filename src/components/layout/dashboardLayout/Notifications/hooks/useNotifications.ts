"use client";

import { axiosInstance } from "@/src/helpers/axios/axiosInstance";
import { useGet } from "@/src/hooks/useGet";
import { useInfiniteGet } from "@/src/hooks/useInfiniteGet";
import { IGenericErrorResponse, ReadFilter } from "@/src/types/common/common";
import { INotification, IUnreadCount } from "@/src/types/notification";
import { getApiErrorMessage } from "@/src/utils/apiError";
import { uniqueById } from "@/src/utils/infiniteCache";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "react-toastify";
import {
  LIST_QUERY_KEY,
  markReadInList,
  NotificationListCache,
  NOTIFICATIONS_ENDPOINT,
  NOTIFICATIONS_QUERY_KEY,
  READ_ALL_ENDPOINT,
  readEndpoint,
  UNREAD_COUNT_ENDPOINT,
  UNREAD_COUNT_QUERY_KEY,
  UnreadCountCache,
  updateUnreadCount,
} from "../utils/notificationData";

/** Notification list + unread count, and the mark-read actions. */
export function useNotifications(filter: ReadFilter) {
  const queryClient = useQueryClient();

  // GET /notifications?page=&size=&unreadOnly=. The API has no "read only"
  // filter, so that one works on the rows loaded so far.
  const list = useInfiniteGet<INotification>(NOTIFICATIONS_ENDPOINT, LIST_QUERY_KEY, {
    unreadOnly: filter === "unread" ? true : undefined,
  });
  // GET /notifications/unread-count
  const { data: countRes } = useGet<IUnreadCount>(UNREAD_COUNT_ENDPOINT, UNREAD_COUNT_QUERY_KEY);

  // PATCH /notifications/{id}/read, or /notifications/read-all without an id.
  // Shown as read at once; the refetch afterwards also undoes it on failure.
  const { mutate: markRead } = useMutation<unknown, IGenericErrorResponse, string | undefined>({
    mutationFn: (id) => axiosInstance.patch(id ? readEndpoint(id) : READ_ALL_ENDPOINT),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      queryClient.setQueriesData<NotificationListCache>({ queryKey: LIST_QUERY_KEY }, (c) =>
        markReadInList(c, id)
      );
      queryClient.setQueryData<UnreadCountCache>(UNREAD_COUNT_QUERY_KEY, (c) =>
        updateUnreadCount(c, (count) => (id ? count - 1 : 0))
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update notifications."));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }),
  });

  const items = useMemo(
    () =>
      uniqueById(list.items).filter((n) => filter === "all" || n.read === (filter === "read")),
    [list.items, filter]
  );

  return {
    items,
    unreadCount: countRes?.data?.unreadCount ?? 0,
    isLoading: list.isLoading,
    isError: list.isError,
    hasNextPage: list.hasNextPage,
    isFetchingNextPage: list.isFetchingNextPage,
    fetchNextPage: list.fetchNextPage,
    refetch: list.refetch,
    markRead: (id: string) => markRead(id),
    markAllRead: () => markRead(undefined),
  };
}
