import { IChatMessage } from "@/src/types/chat";
import { InfiniteListCache, prependItem } from "@/src/utils/infiniteCache";
import { QueryClient } from "@tanstack/react-query";

export const VISITOR_CHATS_ENDPOINT = "/chat/conversations";
export const MY_CHATS_ENDPOINT = `${VISITOR_CHATS_ENDPOINT}/mine`;
export const STAFF_CHATS_ENDPOINT = "/chat/staff/conversations";
export const messagesEndpoint = (base: string, id: string) => `${base}/${id}/messages`;

export const CHAT_DESTINATION = "/user/queue/chat";
export const CHAT_TOKEN_HEADER = "X-Chat-Token";

export const MY_CHATS_QUERY_KEY = ["chat-mine"];
/** Staff and visitor messages are cached apart (`base` is the endpoint). */
export const messagesQueryKey = (base: string, id?: string) => [
  "chat-messages",
  base,
  ...(id ? [id] : []),
];

export const WELCOME = "Hi! 👋 I'm your shopping assistant. How can I help?";
export const WAITING = "Thanks! A team member will reply here shortly.";
export const QUICK_MESSAGES = ["Track my order", "Return policy", "Find my size"];

/** Show a sent or received message at once; one that is already listed is ignored. */
export const addChatMessage = (queryClient: QueryClient, base: string, message: IChatMessage) => {
  const queryKey = messagesQueryKey(base, message.conversationId);
  const isLoading = queryClient.isFetching({ queryKey }) > 0;
  queryClient.setQueriesData<InfiniteListCache<IChatMessage>>({ queryKey }, (c) =>
    prependItem(c, message)
  );
  // That response may predate the message and would overwrite it.
  if (isLoading) void queryClient.invalidateQueries({ queryKey });
};
