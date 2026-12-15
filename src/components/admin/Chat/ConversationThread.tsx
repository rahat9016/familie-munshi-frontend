"use client";

import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import { useChatMessages } from "@/src/components/shared/SupportChat/hooks/useChatMessages";
import {
  addChatMessage,
  messagesEndpoint,
  STAFF_CHATS_ENDPOINT,
} from "@/src/components/shared/SupportChat/utils/chatData";
import { Button } from "@/src/components/ui/button";
import { usePatch } from "@/src/hooks/usePatch";
import { usePost } from "@/src/hooks/usePost";
import { IChatMessage, IStaffConversation } from "@/src/types/chat";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import ReplyForm from "./Form/ReplyForm";
import { ReplyFormType, replySchema } from "./Schema";
import ThreadMessages from "./ThreadMessages";
import { ConversationThreadProps } from "./types";
import { assistantSuggestions } from "./utils/assistantSuggestions";
import { initials } from "./utils/chatFormat";
import { STAFF_CHATS_QUERY_KEY, staffChatEndpoint, visitorLabel } from "./utils/chatQueries";

/** Right column: visitor header, messages grouped by day, reply box. */
export default function ConversationThread({ conversation: c, canReply }: ConversationThreadProps) {
  const queryClient = useQueryClient();
  const name = visitorLabel(c);
  const listRef = useRef<HTMLDivElement>(null);
  const methods = useForm<ReplyFormType>({ resolver: yupResolver(replySchema), defaultValues: { text: "" } });

  const { messages, isLoading, error, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useChatMessages(STAFF_CHATS_ENDPOINT, c.id);

  // POST /chat/staff/conversations/{id}/messages
  const reply = usePost<IChatMessage>(messagesEndpoint(STAFF_CHATS_ENDPOINT, c.id), undefined, [
    [STAFF_CHATS_QUERY_KEY],
  ]);
  // PATCH /chat/staff/conversations/{id}/close
  const close = usePatch<IStaffConversation>(
    () => toast.success("Chat closed"),
    [[STAFF_CHATS_QUERY_KEY]],
    `${staffChatEndpoint(c.id)}/close`
  );

  // Follow new messages, but not older ones loaded on top.
  const newestId = messages[messages.length - 1]?.id;
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [newestId]);

  const onSubmit = (data: ReplyFormType) => {
    reply
      .mutateAsync({ data: { message: data.text } })
      .then((message) => {
        addChatMessage(queryClient, STAFF_CHATS_ENDPOINT, message);
        methods.reset({ text: "" });
      })
      .catch(() => {
        // error surfaced via `error` prop, the text stays in the box
      });
  };

  return (
    <section className="flex min-h-0 flex-col bg-white">
      <header className="flex items-center gap-3 border-b border-light-dark px-5 py-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
          {initials(name)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-secondary-dark">
            {name}
            {c.guest && c.name !== "Guest" && <span className="ml-2 text-xs font-normal text-secondary-gary">Guest</span>}
          </h2>
          <p className="truncate text-xs text-secondary-gary">
            {[c.email, c.phone].filter(Boolean).join(" · ") || "No contact details"}
          </p>
        </div>
        {c.status === "CLOSED" ? (
          <span className="text-xs text-secondary-gary">Closed</span>
        ) : (
          canReply && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={close.isPending}
              title="A new message opens the chat again"
              onClick={() => close.mutate({})}
            >
              Close chat
            </Button>
          )
        )}
      </header>

      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto bg-[#FAFAFB] px-5 py-4">
        {hasNextPage && (
          <button
            type="button"
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
            className="mx-auto block text-xs text-primary hover:underline disabled:opacity-60"
          >
            {isFetchingNextPage ? "Loading…" : "Older messages"}
          </button>
        )}
        {isLoading && <p className="py-6 text-center text-sm text-secondary-gary">Loading messages…</p>}
        <ErrorMessage error={error} />
        <ThreadMessages messages={messages} visitorName={name} />
      </div>

      <div className="border-t border-light-dark">
        {canReply ? (
          <FormProvider {...methods}>
            <ReplyForm
              suggestions={assistantSuggestions(messages)}
              onSubmit={onSubmit}
              disabled={reply.isPending}
              error={reply.error}
            />
          </FormProvider>
        ) : (
          <p className="p-4 text-center text-xs text-secondary-gary">
            You can read this chat but don&apos;t have permission to reply.
          </p>
        )}
      </div>
    </section>
  );
}
