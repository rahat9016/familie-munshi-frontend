"use client";

import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import {
  addChatMessage,
  CHAT_DESTINATION,
  messagesQueryKey,
  STAFF_CHATS_ENDPOINT,
} from "@/src/components/shared/SupportChat/utils/chatData";
import { PERMISSION } from "@/src/constants/auth/permissions";
import { useGet } from "@/src/hooks/useGet";
import { useInfiniteGet } from "@/src/hooks/useInfiniteGet";
import { useNotificationSound } from "@/src/hooks/useNotificationSound";
import { useSearchDebounce } from "@/src/hooks/useSearchDebounce";
import { useStompSubscription } from "@/src/hooks/useStompSubscription";
import { useUrlParam } from "@/src/hooks/useUrlParam";
import { selectHasPermission } from "@/src/lib/redux/features/rbac/rbacSelectors";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { IChatMessage, IStaffConversation } from "@/src/types/chat";
import { ReadFilter } from "@/src/types/common/common";
import { uniqueById } from "@/src/utils/infiniteCache";
import { useQueryClient } from "@tanstack/react-query";
import { MessagesSquare } from "lucide-react";
import { useEffect, useState } from "react";
import ConversationList from "./ConversationList";
import ConversationThread from "./ConversationThread";
import { useReadChatNotifications } from "./hooks/useReadChatNotifications";
import { isChatUnread, markChatRead, useReadChats } from "./hooks/useReadChats";
import { STAFF_CHATS_QUERY_KEY, staffChatEndpoint } from "./utils/chatQueries";

/**
 * Admin Chat: messages visitors send through the storefront chat; staff reply
 * here and the visitor sees it live. `?c=<id>` opens a conversation.
 */
export default function ChatPage() {
  const queryClient = useQueryClient();
  const playSound = useNotificationSound();
  const canReply = useAppSelector(selectHasPermission(PERMISSION.CHAT_REPLY));
  const [selectedId, setSelectedId] = useUrlParam("c");
  const [filter, setFilter] = useState<ReadFilter>("all");
  const { search, debouncedSearch, setSearch } = useSearchDebounce(300);

  // GET /chat/staff/conversations?search=&page=&size=
  const list = useInfiniteGet<IStaffConversation>(
    STAFF_CHATS_ENDPOINT,
    [STAFF_CHATS_QUERY_KEY, "list"],
    { search: debouncedSearch.trim() },
    // The read filter works on loaded rows, so load as many as the API allows.
    { size: 100 }
  );
  const conversations = uniqueById(list.items);

  // GET /chat/staff/conversations/{id}. The open chat may not be in the list
  // (older page, other search, or opened from a notification).
  const detail = useGet<IStaffConversation>(
    staffChatEndpoint(selectedId ?? ""),
    [STAFF_CHATS_QUERY_KEY, "detail", selectedId ?? ""],
    undefined,
    { enabled: !!selectedId }
  );
  const selected = conversations.find((c) => c.id === selectedId) ?? detail.data?.data;

  const read = useReadChats();
  const rows = conversations
    .map((c) => ({ ...c, unread: isChatUnread(c, read) }))
    // Opening a chat reads it; keep it under "Unread" until another is opened.
    .filter((c) =>
      filter === "all" ? true : filter === "read" ? !c.unread : c.unread || c.id === selectedId
    );

  useReadChatNotifications(selected?.id);

  // The open chat counts as read, including messages that arrive meanwhile.
  useEffect(() => {
    if (selected && isChatUnread(selected, read)) markChatRead(selected);
  }, [selected, read]);

  const refetchConversations = () =>
    void queryClient.invalidateQueries({ queryKey: [STAFF_CHATS_QUERY_KEY] });

  useStompSubscription<IChatMessage>({
    destination: CHAT_DESTINATION,
    identity: "staff",
    onMessage: (message) => {
      // The bell rings only for the first message of a burst.
      if (message.senderType === "VISITOR") playSound();
      addChatMessage(queryClient, STAFF_CHATS_ENDPOINT, message);
      // Order, status and "waiting" of the conversation changed too.
      refetchConversations();
    },
    onSync: () => {
      refetchConversations();
      void queryClient.invalidateQueries({ queryKey: messagesQueryKey(STAFF_CHATS_ENDPOINT) });
    },
  });

  return (
    <div className="grid h-[calc(100vh-9.5rem)] min-h-112 overflow-hidden rounded-xl border border-light-dark bg-white md:grid-cols-[20rem_minmax(0,1fr)]">
      <ConversationList
        conversations={rows}
        selectedId={selectedId}
        search={search}
        filter={filter}
        isLoading={list.isLoading}
        error={list.error}
        hasMore={list.hasNextPage}
        isLoadingMore={list.isFetchingNextPage}
        onLoadMore={() => void list.fetchNextPage()}
        onSearch={setSearch}
        onFilter={setFilter}
        onSelect={setSelectedId}
      />
      {selected ? (
        <ConversationThread key={selected.id} conversation={selected} canReply={canReply} />
      ) : (
        <div className="hidden flex-col items-center justify-center gap-2 bg-[#FAFAFB] text-sm text-secondary-gary md:flex">
          <MessagesSquare className="size-8 text-secondary-gary/60" />
          {detail.error ? (
            <ErrorMessage error={detail.error} />
          ) : detail.isLoading ? (
            "Loading…"
          ) : (
            "Select a conversation to reply."
          )}
        </div>
      )}
    </div>
  );
}
