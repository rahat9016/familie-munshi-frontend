"use client";

import { cn } from "@/src/lib/utils";
import { Fragment } from "react";
import { ThreadMessagesProps } from "./types";
import { dayLabel, initials, timeOf } from "./utils/chatFormat";

/** Messages of one conversation, grouped by day. */
export default function ThreadMessages({ messages, visitorName }: ThreadMessagesProps) {
  return messages.map((m, i) => {
    const prev = messages[i - 1];
    const isStaff = m.senderType === "STAFF";
    const newDay = !prev || dayLabel(prev.createdAt) !== dayLabel(m.createdAt);
    // Avatar only on the first message of a run from the visitor.
    const firstOfRun = !prev || prev.senderType !== m.senderType || newDay;

    return (
      <Fragment key={m.id}>
        {newDay && (
          <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-secondary-gary">
            <span className="h-px flex-1 bg-light-dark" />
            {dayLabel(m.createdAt)}
            <span className="h-px flex-1 bg-light-dark" />
          </div>
        )}

        <div className={cn("flex items-end gap-2", isStaff ? "justify-end" : "justify-start", firstOfRun ? "mt-3" : "mt-1")}>
          {!isStaff &&
            (firstOfRun ? (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                {initials(visitorName)}
              </span>
            ) : (
              <span className="w-7 shrink-0" />
            ))}
          <div
            className={cn(
              "max-w-[70%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
              isStaff
                ? "rounded-br-md bg-primary text-white"
                : "rounded-bl-md border border-light-dark bg-white text-secondary-dark"
            )}
          >
            <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{m.body}</p>
            <p className={cn("mt-1 text-right text-[10px]", isStaff ? "text-white/75" : "text-secondary-gary")}>
              {isStaff && m.senderName ? `${m.senderName} · ` : ""}
              {timeOf(m.createdAt)}
            </p>
          </div>
        </div>
      </Fragment>
    );
  });
}
