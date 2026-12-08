"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { INotification } from "@/src/types/notification";
import { formatDistanceToNow } from "date-fns";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { notificationActions, useNotifications } from "./hooks/useNotifications";

const timeAgo = (iso: string) => {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return "";
  }
};

/** Header bell with unread count and a simple notification list. */
export default function HeaderNotifications() {
  const router = useRouter();
  const items = useNotifications();
  const [open, setOpen] = useState(false);
  const unread = items.filter((n) => !n.read).length;

  const openItem = (n: INotification) => {
    notificationActions.markRead(n.id);
    if (n.href) {
      setOpen(false);
      router.push(n.href);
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
        <div className="flex items-center justify-between border-b border-light-dark px-4 py-3">
          <h2 className="text-sm font-semibold text-secondary-dark">Notifications</h2>
          {unread > 0 && (
            <button type="button" onClick={notificationActions.markAllRead} className="text-xs text-primary hover:underline">
              Mark all as read
            </button>
          )}
        </div>

        <ul className="max-h-96 overflow-y-auto">
          {items.length === 0 && <li className="px-4 py-8 text-center text-sm text-secondary-gary">No notifications</li>}
          {items.map((n) => (
            <li key={n.id} className="border-b border-light-dark/60 last:border-b-0">
              <button type="button" onClick={() => openItem(n)} className="flex w-full gap-3 px-4 py-3 text-left hover:bg-light/60">
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm", n.read ? "text-secondary" : "font-semibold text-secondary-dark")}>
                    {n.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-secondary-gary">{n.message}</span>
                  <span className="mt-1 block text-[11px] text-secondary-gary/80">{timeAgo(n.createdAt)}</span>
                </span>
                {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
