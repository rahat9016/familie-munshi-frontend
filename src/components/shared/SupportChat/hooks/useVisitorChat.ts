"use client";

import { useGet } from "@/src/hooks/useGet";
import { useNotificationSound } from "@/src/hooks/useNotificationSound";
import { usePost } from "@/src/hooks/usePost";
import { useStompSubscription } from "@/src/hooks/useStompSubscription";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { IGenericErrorResponse } from "@/src/types/common/common";
import { IChatMessage, IStartedChat, IVisitorConversation } from "@/src/types/chat";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  addChatMessage,
  CHAT_DESTINATION,
  CHAT_TOKEN_HEADER,
  messagesEndpoint,
  messagesQueryKey,
  MY_CHATS_ENDPOINT,
  MY_CHATS_QUERY_KEY,
  VISITOR_CHATS_ENDPOINT,
} from "../utils/chatData";
import { useChatMessages } from "./useChatMessages";
import { chatStorage, useChatStorage } from "./useChatStorage";

/**
 * This visitor's chat with support. Logged in: their latest chat, on any
 * device. Guest: the chat started in this browser.
 */
export function useVisitorChat(isOpen: boolean) {
  const queryClient = useQueryClient();
  const playSound = useNotificationSound();
  const userId = useAppSelector((state) => state.auth.userInformation.id);
  const { guest, seen } = useChatStorage();

  // GET /chat/conversations/mine, latest first
  const mine = useGet<IVisitorConversation[]>(
    MY_CHATS_ENDPOINT,
    [...MY_CHATS_QUERY_KEY, String(userId ?? "")],
    undefined,
    { enabled: !!userId }
  );

  const conversationId = userId ? mine.data?.data?.[0]?.id : guest?.conversationId;
  const guestHeaders =
    !userId && guest ? { [CHAT_TOKEN_HEADER]: guest.chatToken } : undefined;

  const { messages, isLoading, error, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useChatMessages(VISITOR_CHATS_ENDPOINT, conversationId, guestHeaders);

  // The guest chat no longer exists → start over instead of failing forever.
  const isGone = !userId && error?.statusCode === 404;
  useEffect(() => {
    if (isGone) chatStorage.setGuest(null);
  }, [isGone]);

  useStompSubscription<IChatMessage>({
    destination: CHAT_DESTINATION,
    identity: conversationId ? `${userId || "guest"}:${conversationId}` : "",
    getHeaders: guestHeaders && (async () => guestHeaders),
    onMessage: (message) => {
      // Staff browsing the shop receive every visitor's messages here.
      if (message.conversationId !== conversationId) return;
      if (message.senderType === "STAFF") playSound();
      addChatMessage(queryClient, VISITOR_CHATS_ENDPOINT, message);
    },
    onSync: () =>
      void queryClient.invalidateQueries({
        queryKey: messagesQueryKey(VISITOR_CHATS_ENDPOINT, conversationId),
      }),
  });

  // Replies count as seen while the panel is open.
  const newestAt = messages[messages.length - 1]?.createdAt;
  const seenAt = (conversationId && seen[conversationId]) || "";
  useEffect(() => {
    if (isOpen && conversationId && newestAt && newestAt !== seenAt) {
      chatStorage.markSeen(conversationId, newestAt);
    }
  }, [isOpen, conversationId, newestAt, seenAt]);
  const unread = messages.filter(
    (m) => m.senderType === "STAFF" && (!seenAt || new Date(m.createdAt) > new Date(seenAt))
  ).length;

  const startRequest = usePost<IStartedChat>(VISITOR_CHATS_ENDPOINT);
  const sendRequest = usePost<IChatMessage>();

  /** POST /chat/conversations with the first message; guests get a chatToken. */
  const start = async (message: string) => {
    const { conversation, chatToken } = await startRequest.mutateAsync({ data: { message } });
    if (chatToken) chatStorage.setGuest({ conversationId: conversation.id, chatToken });
    else await queryClient.invalidateQueries({ queryKey: MY_CHATS_QUERY_KEY });
  };

  /** Send in the current chat; the first message starts one. */
  const send = async (message: string) => {
    startRequest.reset();
    sendRequest.reset();
    if (!conversationId) return start(message);
    try {
      const sent = await sendRequest.mutateAsync({
        endpoint: messagesEndpoint(VISITOR_CHATS_ENDPOINT, conversationId),
        data: { message },
        config: { headers: guestHeaders },
      });
      addChatMessage(queryClient, VISITOR_CHATS_ENDPOINT, sent);
    } catch (error) {
      // The saved guest chat is gone → continue in a new one.
      if (userId || (error as IGenericErrorResponse).statusCode !== 404) throw error;
      sendRequest.reset();
      chatStorage.setGuest(null);
      await start(message);
    }
  };

  return {
    messages,
    unread,
    isLoading: isLoading || mine.isLoading,
    loadError: isGone ? null : (error ?? mine.error),
    hasOlder: hasNextPage,
    isLoadingOlder: isFetchingNextPage,
    loadOlder: () => void fetchNextPage(),
    send,
    isSending: startRequest.isPending || sendRequest.isPending,
    sendError: startRequest.error ?? sendRequest.error,
  };
}
