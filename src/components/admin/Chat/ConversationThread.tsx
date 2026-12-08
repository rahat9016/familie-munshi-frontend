"use client";

import { cn } from "@/src/lib/utils";
import { yupResolver } from "@hookform/resolvers/yup";
import { Trash2 } from "lucide-react";
import { Fragment, useEffect, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import ReplyForm from "./Form/ReplyForm";
import { ReplyFormType, replySchema } from "./Schema";
import { ConversationThreadProps } from "./types";
import { assistantSuggestions } from "./utils/assistantSuggestions";
import { dayLabel, initials, timeOf } from "./utils/chatFormat";

/** Right column: customer header, messages grouped by day, reply box. */
export default function ConversationThread({ conversation: c, onReply, onDelete }: ConversationThreadProps) {
  const endRef = useRef<HTMLDivElement>(null);
  const methods = useForm<ReplyFormType>({ resolver: yupResolver(replySchema), defaultValues: { text: "" } });

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [c.id, c.messages.length]);

  return (
    <section className="flex min-h-0 flex-col bg-white">
      <header className="flex items-center gap-3 border-b border-light-dark px-5 py-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
          {initials(c.customerName)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-secondary-dark">{c.customerName}</h2>
          <p className="truncate text-xs text-secondary-gary">{c.customerEmail || "Guest visitor"}</p>
        </div>
        <button
          type="button"
          aria-label="Delete conversation"
          title="Delete conversation"
          onClick={onDelete}
          className="flex size-9 items-center justify-center rounded-lg text-secondary-gary hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="size-4" />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto bg-[#FAFAFB] px-5 py-4">
        {c.messages.map((m, i) => {
          const prev = c.messages[i - 1];
          const newDay = !prev || dayLabel(prev.createdAt) !== dayLabel(m.createdAt);
          // Avatar only on the first message of a run from the customer.
          const firstOfRun = !prev || prev.from !== m.from || newDay;

          return (
            <Fragment key={m.id}>
              {newDay && (
                <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-secondary-gary">
                  <span className="h-px flex-1 bg-light-dark" />
                  {dayLabel(m.createdAt)}
                  <span className="h-px flex-1 bg-light-dark" />
                </div>
              )}

              {m.from === "bot" ? (
                <p className="my-3 text-center text-xs text-secondary-gary">
                  <span className="rounded-full bg-white px-3 py-1 shadow-sm">Assistant: {m.text}</span>
                </p>
              ) : (
                <div className={cn("flex items-end gap-2", m.from === "admin" ? "justify-end" : "justify-start", firstOfRun ? "mt-3" : "mt-1")}>
                  {m.from === "customer" &&
                    (firstOfRun ? (
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                        {initials(c.customerName)}
                      </span>
                    ) : (
                      <span className="w-7 shrink-0" />
                    ))}
                  <div
                    className={cn(
                      "max-w-[70%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
                      m.from === "admin"
                        ? "rounded-br-md bg-primary text-white"
                        : "rounded-bl-md border border-light-dark bg-white text-secondary-dark"
                    )}
                  >
                    <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{m.text}</p>
                    <p className={cn("mt-1 text-right text-[10px]", m.from === "admin" ? "text-white/75" : "text-secondary-gary")}>
                      {m.from === "admin" && m.author ? `${m.author} · ` : ""}
                      {timeOf(m.createdAt)}
                    </p>
                  </div>
                </div>
              )}
            </Fragment>
          );
        })}
        <div ref={endRef} />
      </div>

      <div className="border-t border-light-dark">
        <FormProvider {...methods}>
          <ReplyForm
            suggestions={assistantSuggestions(c)}
            onSubmit={(d) => {
              onReply(d.text.trim());
              methods.reset({ text: "" });
            }}
          />
        </FormProvider>
      </div>
    </section>
  );
}
