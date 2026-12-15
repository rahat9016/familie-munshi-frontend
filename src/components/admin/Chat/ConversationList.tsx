"use client";

import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import ReadFilterTabs from "@/src/components/shared/ReadFilterTabs/ReadFilterTabs";
import { Skeleton } from "@/src/components/ui/skeleton";
import { cn } from "@/src/lib/utils";
import { Search } from "lucide-react";
import { ConversationListProps } from "./types";
import { initials, shortAgo } from "./utils/chatFormat";
import { statusText, visitorLabel } from "./utils/chatQueries";

/** Left column: search, read filter and the conversations. */
export default function ConversationList({
  conversations,
  selectedId,
  search,
  filter,
  isLoading,
  error,
  hasMore,
  isLoadingMore,
  onLoadMore,
  onSearch,
  onFilter,
  onSelect,
}: ConversationListProps) {
  return (
    <aside className="flex min-h-0 flex-col border-r border-light-dark bg-white">
      <div className="space-y-3 p-4">
        <label className="flex h-10 items-center gap-2 rounded-lg bg-light px-3">
          <Search className="size-4 text-secondary-gary" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search name or email"
            className="h-full flex-1 bg-transparent text-sm outline-none placeholder:text-secondary-gary"
          />
        </label>
        <ReadFilterTabs value={filter} onChange={onFilter} />
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto pb-2">
        {isLoading &&
          [0, 1, 2, 3].map((i) => (
            <li key={i} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <span className="flex-1 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </span>
            </li>
          ))}
        {error && (
          <li className="p-4">
            <ErrorMessage error={error} />
          </li>
        )}
        {!isLoading && !error && conversations.length === 0 && <li className="p-6 text-center text-sm text-secondary-gary">No conversations</li>}
        {conversations.map((c) => {
          const active = selectedId === c.id;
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
                  {initials(visitorLabel(c))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cn("truncate text-sm", c.unread ? "font-semibold text-secondary-dark" : "font-medium text-secondary")}>
                      {visitorLabel(c)}
                    </span>
                    <span className={cn("shrink-0 text-[11px]", c.unread ? "font-semibold text-primary" : "text-secondary-gary")}>
                      {shortAgo(c.lastMessageAt)}
                    </span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span className={cn("truncate text-xs", c.unread ? "text-secondary-dark" : "text-secondary-gary")}>{statusText(c)}</span>
                    {c.unread && <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        {hasMore && (
          <li className="p-2 text-center">
            <button
              type="button"
              disabled={isLoadingMore}
              onClick={onLoadMore}
              className="text-xs text-primary hover:underline disabled:opacity-60"
            >
              {isLoadingMore ? "Loading…" : "Load more"}
            </button>
          </li>
        )}
      </ul>
    </aside>
  );
}
