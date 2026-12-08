"use client";

import { chatActions, useConversations } from "@/src/components/shared/SupportChat/hooks/useSupportChat";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { MessagesSquare } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ConversationList from "./ConversationList";
import ConversationThread from "./ConversationThread";
import { ConversationFilter } from "./types";

/**
 * Admin Chat: messages customers send through the storefront Assistant
 * ("Shopping Consultant"); the admin replies here and the customer sees it
 * in their chat. `?c=<id>` opens a conversation.
 */
export default function ChatPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const conversations = useConversations();
  const { firstName, lastName } = useAppSelector((state) => state.auth.userInformation);
  const adminName = [firstName, lastName].filter(Boolean).join(" ") || "Support";

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ConversationFilter>("all");
  const [deleting, setDeleting] = useState<string>();

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...conversations]
      .filter((c) => filter === "all" || c.unreadForAdmin > 0)
      .filter(
        (c) =>
          !q ||
          `${c.customerName} ${c.customerEmail} ${c.messages.map((m) => m.text).join(" ")}`.toLowerCase().includes(q)
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [conversations, search, filter]);

  const selectedId = params.get("c") ?? list[0]?.id;
  const selected = conversations.find((c) => c.id === selectedId);

  // Opening a conversation clears its unread count.
  useEffect(() => {
    if (selected?.unreadForAdmin) chatActions.markReadByAdmin(selected.id);
  }, [selected?.id, selected?.unreadForAdmin]);

  const select = (id: string) => router.replace(`${pathname}?c=${id}`, { scroll: false });

  return (
    <div>
      <div className="grid h-[calc(100vh-9.5rem)] min-h-112 overflow-hidden rounded-xl border border-light-dark bg-white md:grid-cols-[20rem_minmax(0,1fr)]">
        <ConversationList
          conversations={list}
          selectedId={selected?.id}
          search={search}
          filter={filter}
          onSearch={setSearch}
          onFilter={setFilter}
          onSelect={select}
        />
        {selected ? (
          <ConversationThread
            key={selected.id}
            conversation={selected}
            onReply={(text) => chatActions.sendFromAdmin(selected.id, text, adminName)}
            onDelete={() => setDeleting(selected.id)}
          />
        ) : (
          <div className="hidden flex-col items-center justify-center gap-2 bg-[#FAFAFB] text-sm text-secondary-gary md:flex">
            <MessagesSquare className="size-8 text-secondary-gary/60" />
            Select a conversation to reply.
          </div>
        )}
      </div>

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) chatActions.remove(deleting);
          setDeleting(undefined);
          router.replace(pathname, { scroll: false });
        }}
        title="Delete conversation?"
        description="All messages in this conversation will be removed for you and the customer."
      />
    </div>
  );
}
