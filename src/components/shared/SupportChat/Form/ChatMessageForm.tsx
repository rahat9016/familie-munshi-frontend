"use client";

import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import { Send } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { ChatMessageFormType } from "../Schema";
import { ChatMessageFormProps } from "../types";
import { QUICK_MESSAGES } from "../utils/chatData";

/** Message box of a running chat, with one-click quick messages. */
export default function ChatMessageForm({ onSubmit, error, isPending = false }: ChatMessageFormProps) {
  const methods = useFormContext<ChatMessageFormType>();
  const invalid = methods.formState.errors.message;

  return (
    <div className="space-y-2 border-t border-gray-100 p-3">
      <div className="flex flex-wrap gap-1.5">
        {QUICK_MESSAGES.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isPending}
            onClick={() => onSubmit({ message: q })}
            className="rounded-full border border-gray-200 px-2.5 py-1 text-xs text-secondary hover:bg-light disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>
      <ErrorMessage error={invalid ?? error} />
      <form onSubmit={methods.handleSubmit(onSubmit)} className="flex items-center gap-2">
        <input
          {...methods.register("message")}
          autoComplete="off"
          aria-label="Message"
          placeholder="Type a message…"
          className="h-10 min-w-0 flex-1 rounded-full border border-gray-200 px-4 text-sm focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          aria-label="send"
          disabled={isPending}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white disabled:opacity-50"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
