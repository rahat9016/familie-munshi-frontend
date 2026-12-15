"use client";

import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import { cn } from "@/src/lib/utils";
import { useEffect, useRef } from "react";
import { ChatMessagesProps } from "./types";
import { WAITING, WELCOME } from "./utils/chatData";

const BUBBLE = "max-w-[80%] rounded-2xl px-3 py-2 text-sm";
const THEIRS = "rounded-bl-sm bg-white text-secondary shadow-sm";

/** Message history of the storefront chat. */
export default function ChatMessages({
  messages,
  isOpen,
  isLoading,
  loadError,
  hasOlder,
  isLoadingOlder,
  onLoadOlder,
}: ChatMessagesProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const newestId = messages[messages.length - 1]?.id;

  // Follow new messages, but not older ones loaded on top.
  useEffect(() => {
    if (isOpen) listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [newestId, isOpen]);

  return (
    <div ref={listRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-light p-3">
      {hasOlder ? (
        <button
          type="button"
          onClick={onLoadOlder}
          disabled={isLoadingOlder}
          className="mx-auto block text-xs text-primary hover:underline disabled:opacity-60"
        >
          {isLoadingOlder ? "Loading…" : "Older messages"}
        </button>
      ) : (
        <div className="flex justify-start">
          <span className={cn(BUBBLE, THEIRS)}>{WELCOME}</span>
        </div>
      )}
      {isLoading && <p className="text-center text-xs text-secondary-gary">Loading…</p>}
      <ErrorMessage error={loadError} />
      {messages.map((m) => {
        const isMine = m.senderType === "VISITOR";
        return (
          <div key={m.id} className={cn("flex flex-col", isMine ? "items-end" : "items-start")}>
            {!isMine && (
              <span className="mb-0.5 px-1 text-[10px] font-medium text-secondary-gary">
                {m.senderName || "Support"}
              </span>
            )}
            <span
              className={cn(
                BUBBLE,
                "whitespace-pre-wrap [overflow-wrap:anywhere]",
                isMine ? "rounded-br-sm bg-primary text-white" : THEIRS
              )}
            >
              {m.body}
            </span>
          </div>
        );
      })}
      {messages.length > 0 && !hasOlder && messages.every((m) => m.senderType === "VISITOR") && (
        <div className="flex justify-start">
          <span className={cn(BUBBLE, THEIRS)}>{WAITING}</span>
        </div>
      )}
    </div>
  );
}
