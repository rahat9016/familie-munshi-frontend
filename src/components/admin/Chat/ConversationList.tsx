"use client";

import { cn } from "@/src/lib/utils";
import { Search } from "lucide-react";
import { ConversationFilter, ConversationListProps } from "./types";
import { lastMessage } from "./utils/assistantSuggestions";
import { initials, shortAgo } from "./utils/chatFormat";

const FILTERS: { value: ConversationFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
];

/** Left column: search, All/Unread and the conversations. */
export default function ConversationList({ conversations, selectedId, search, filter, onSearch, onFilter, onSelect }: ConversationListProps) {
  return (
    <aside className="flex min-h-0 flex-col border-r border-light-dark bg-white">
      <div className="space-y-3 p-4">
        <label className="flex h-10 items-center gap-2 rounded-lg bg-light px-3">
          <Search className="size-4 text-secondary-gary" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search"
            className="h-full flex-1 bg-transparent text-sm outline-none placeholder:text-secondary-gary"
          />
        </label>
        <div className="flex gap-4 border-b border-light-dark">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => onFilter(f.value)}
              className={cn(
                "-mb-px border-b-2 pb-2 text-sm font-medium",
                filter === f.value ? "border-primary text-primary" : "border-transparent text-secondary-gary hover:text-secondary-dark"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto pb-2">
        {conversations.length === 0 && <li className="p-6 text-center text-sm text-secondary-gary">No conversations</li>}
        {conversations.map((c) => {
          const active = selectedId === c.id;
          const unread = c.unreadForAdmin > 0;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onSelect(c.id)}
                className={cn(
                  "relative flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                  active ? "bg-primary/5" : "hover:bg-light/60"
                )}
              >
                {active && <span className="absolute inset-y-2 left-0 w-1 rounded-r bg-primary" aria-hidden />}
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {initials(c.customerName)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cn("truncate text-sm", unread ? "font-semibold text-secondary-dark" : "font-medium text-secondary")}>
                      {c.customerName}
                    </span>
                    <span className={cn("shrink-0 text-[11px]", unread ? "font-semibold text-primary" : "text-secondary-gary")}>
                      {shortAgo(c.updatedAt)}
                    </span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span className={cn("truncate text-xs", unread ? "text-secondary-dark" : "text-secondary-gary")}>{lastMessage(c)}</span>
                    {unread && (
                      <span className="flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                        {c.unreadForAdmin}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
