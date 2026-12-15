"use client";

import { useNotifications } from "@/src/components/layout/dashboardLayout/Notifications/hooks/useNotifications";
import { useEffect, useRef } from "react";

/** Opening a chat also reads its notifications in the header bell. */
export function useReadChatNotifications(conversationId?: string) {
  const { items, markRead } = useNotifications("unread");
  // Once per notification: a failed request must not be repeated forever.
  const requested = useRef(new Set<string>());

  useEffect(() => {
    if (!conversationId) return;
    for (const n of items) {
      if (n.type !== "CHAT_MESSAGE" || n.referenceId !== conversationId) continue;
      if (requested.current.has(n.id)) continue;
      requested.current.add(n.id);
      markRead(n.id);
    }
  }, [items, conversationId, markRead]);
}
