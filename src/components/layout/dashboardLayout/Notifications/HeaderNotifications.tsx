"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import ReadFilterTabs from "@/src/components/shared/ReadFilterTabs/ReadFilterTabs";
import SoundToggle from "@/src/components/shared/SoundToggle/SoundToggle";
import { Skeleton } from "@/src/components/ui/skeleton";
import { selectRbac } from "@/src/lib/redux/features/rbac/rbacSelectors";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { cn } from "@/src/lib/utils";
import { ReadFilter } from "@/src/types/common/common";
import { INotification } from "@/src/types/notification";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useNotifications } from "./hooks/useNotifications";
import { useNotificationSocket } from "./hooks/useNotificationSocket";
import { getNotificationHref, timeAgo } from "./utils/notificationData";

/** Header bell with unread count and the live notification list. */
export default function HeaderNotifications() {
  const router = useRouter();
  const [filter, setFilter] = useState<ReadFilter>("all");
  const permissions = useAppSelector(selectRbac).permissionNames;
  const {
    items,
    unreadCount: unread,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
    markRead,
    markAllRead,
  } = useNotifications(filter);
  useNotificationSocket();
  const [open, setOpen] = useState(false);

  const openItem = (n: INotification) => {
    if (!n.read) markRead(n.id);
    const href = getNotificationHref(n, permissions);
    if (href) {
      setOpen(false);
      router.push(href);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          title="Notifications"
          className="relative flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary/20"
        >
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" sideOffset={8} className="w-80 max-w-[calc(100vw-1.5rem)] bg-white p-0">
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-sm font-semibold text-secondary-dark">Notifications</h2>
          <div className="flex items-center gap-3">
            {unread > 0 && (
              <button type="button" onClick={markAllRead} className="text-xs text-primary hover:underline">
                Mark all as read
              </button>
            )}
            <SoundToggle className="text-secondary-gary hover:text-primary" />
          </div>
        </div>

        <ReadFilterTabs value={filter} onChange={setFilter} className="px-4" />

        <ul className="max-h-96 overflow-y-auto">
          {isLoading &&
            [0, 1, 2].map((i) => (
              <li key={i} className="space-y-2 px-4 py-3">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-full" />
              </li>
            ))}
          {!isLoading && items.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-secondary-gary">
              {isError ? (
                <>
                  Could not load notifications.{" "}
                  <button type="button" onClick={() => refetch()} className="text-primary hover:underline">
                    Try again
                  </button>
                </>
              ) : (
                filter === "all" ? "No notifications" : `No ${filter} notifications`
              )}
            </li>
          )}
          {items.map((n) => (
            <li key={n.id} className="border-b border-light-dark/60 last:border-b-0">
              <button type="button" onClick={() => openItem(n)} className="flex w-full gap-3 px-4 py-3 text-left hover:bg-light/60">
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm", n.read ? "text-secondary" : "font-semibold text-secondary-dark")}>
                    {n.title}
                  </span>
                  {n.body && <span className="mt-0.5 block text-xs text-secondary-gary">{n.body}</span>}
                  <span className="mt-1 block text-[11px] text-secondary-gary/80">
                    {[n.branchName, timeAgo(n.createdAt)].filter(Boolean).join(" · ")}
                  </span>
                </span>
                {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
              </button>
            </li>
          ))}
          {hasNextPage && (
            <li className="p-2 text-center">
              <button
                type="button"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
                className="text-xs text-primary hover:underline disabled:opacity-60"
              >
                {isFetchingNextPage ? "Loading…" : "Load more"}
              </button>
            </li>
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
