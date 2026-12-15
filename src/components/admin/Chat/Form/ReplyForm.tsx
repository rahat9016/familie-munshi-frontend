"use client";

import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import { Send, Sparkles } from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { ReplyFormType } from "../Schema";
import { ReplyFormProps } from "../types";

/** Reply box: Enter sends, Shift+Enter adds a line; Assistant chips fill the text. */
export default function ReplyForm({ onSubmit, suggestions, disabled = false, error }: ReplyFormProps) {
  const methods = useFormContext<ReplyFormType>();
  const text = useWatch({ control: methods.control, name: "text" });
  const submit = methods.handleSubmit(onSubmit);

  return (
    <form onSubmit={submit} className="space-y-2 bg-white px-4 pb-4 pt-3">
      {suggestions.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <Sparkles className="size-4 shrink-0 text-primary" aria-label="Assistant suggestions" />
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              disabled={disabled}
              title={s}
              onClick={() => methods.setValue("text", s, { shouldValidate: true })}
              className="max-w-72 shrink-0 truncate rounded-full bg-primary/5 px-3 py-1 text-xs text-secondary hover:bg-primary/10 hover:text-primary disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <ErrorMessage error={methods.formState.errors.text ?? error} />
      <div className="flex items-end gap-2 rounded-xl border border-light-dark bg-white p-2 focus-within:border-primary">
        <Controller
          name="text"
          control={methods.control}
          render={({ field }) => (
            <textarea
              {...field}
              rows={1}
              placeholder="Write a reply…"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  if (!disabled) void submit();
                }
              }}
              className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none [field-sizing:content]"
            />
          )}
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={disabled || !text?.trim()}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white transition-opacity hover:bg-primary/90 disabled:opacity-40"
        >
          <Send className="size-4" />
        </button>
      </div>
      <p className="px-1 text-[11px] text-secondary-gary">Enter to send · Shift + Enter for a new line</p>
    </form>
  );
}
