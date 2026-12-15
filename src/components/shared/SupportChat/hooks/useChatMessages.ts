"use client";

import { useInfiniteGet } from "@/src/hooks/useInfiniteGet";
import { IChatMessage } from "@/src/types/chat";
import { uniqueById } from "@/src/utils/infiniteCache";
import { useMemo } from "react";
import { messagesEndpoint, messagesQueryKey } from "../utils/chatData";

/**
 * GET {base}/{id}/messages, oldest first for display (the API returns newest
 * first). `fetchNextPage` loads older messages.
 */
export function useChatMessages(
  base: string,
  conversationId?: string,
  headers?: Record<string, string>
) {
  const { items, ...query } = useInfiniteGet<IChatMessage>(
    messagesEndpoint(base, conversationId ?? ""),
    messagesQueryKey(base, conversationId),
    undefined,
    { enabled: !!conversationId, size: 50, headers }
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `items` is rebuilt on every render
  const messages = useMemo(() => uniqueById(items).reverse(), [query.data]);

  return { ...query, messages };
}
