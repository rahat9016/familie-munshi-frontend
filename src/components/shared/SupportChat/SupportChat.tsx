"use client";

import SoundToggle from "@/src/components/shared/SoundToggle/SoundToggle";
import { yupResolver } from "@hookform/resolvers/yup";
import { Bot, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import ChatMessages from "./ChatMessages";
import ChatMessageForm from "./Form/ChatMessageForm";
import { useVisitorChat } from "./hooks/useVisitorChat";
import { ChatMessageFormType, chatMessageSchema } from "./Schema";
import { SupportChatProps } from "./types";
import { CHAT_SEND_EVENT } from "./utils/chatEvents";

/** Storefront chat: the visitor writes here, staff answer in /admin/chat. */
export default function SupportChat({ isOpen, onOpenChange }: SupportChatProps) {
  const chat = useVisitorChat(isOpen);

  const methods = useForm<ChatMessageFormType>({
    resolver: yupResolver(chatMessageSchema),
    defaultValues: { message: "" },
  });

  // Messages sent from elsewhere in the shop (e.g. a custom design's "Get Price").
  const sendRef = useRef(chat.send);
  useEffect(() => {
    sendRef.current = chat.send;
  });
  useEffect(() => {
    const onRequest = (e: Event) => {
      onOpenChange(true);
      sendRef.current((e as CustomEvent<string>).detail).catch(() => {
        // error surfaced via `error` prop
      });
    };
    window.addEventListener(CHAT_SEND_EVENT, onRequest);
    return () => window.removeEventListener(CHAT_SEND_EVENT, onRequest);
  }, [onOpenChange]);

  const onSend = ({ message }: ChatMessageFormType) => {
    chat
      .send(message)
      .then(() => {
        // A quick message leaves a typed draft alone.
        if (methods.getValues("message").trim() === message) methods.reset();
      })
      .catch(() => {
        // error surfaced via `error` prop, the text stays in the box
      });
  };

  return (
    <>
      {/* Chat panel — smooth open/close */}
      <div
        inert={!isOpen}
        className={`fixed bottom-36 right-4 z-50 flex h-[min(480px,calc(100dvh-10rem))] w-[330px] max-w-[calc(100vw-2rem)] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl transition-all duration-300 ease-out lg:bottom-24 ${
          isOpen
            ? "scale-100 opacity-100 translate-y-0"
            : "pointer-events-none scale-95 opacity-0 translate-y-3"
        }`}
      >
        <div className="flex items-center justify-between bg-primary px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <Bot size={20} />
            <span className="font-semibold">Assistant</span>
          </div>
          <div className="flex items-center gap-3">
            <SoundToggle />
            <button type="button" onClick={() => onOpenChange(false)} aria-label="close chat">
              <X size={18} />
            </button>
          </div>
        </div>

        <ChatMessages
          messages={chat.messages}
          isOpen={isOpen}
          isLoading={chat.isLoading}
          loadError={chat.loadError}
          hasOlder={chat.hasOlder}
          isLoadingOlder={chat.isLoadingOlder}
          onLoadOlder={chat.loadOlder}
        />

        <FormProvider {...methods}>
          <ChatMessageForm
            onSubmit={onSend}
            error={chat.sendError}
            isPending={chat.isSending || chat.isLoading}
          />
        </FormProvider>
      </div>

      {/* Assistant — placed 20% up, hidden while chat is open (panel has its own close) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Open shopping consultant"
          className="fixed bottom-32 right-4 z-50 cursor-pointer rounded-2xl bg-primary/20 px-2.5 py-1 text-center text-sm font-semibold leading-tight text-primary backdrop-blur-md transition-transform hover:scale-105 hover:bg-primary/30"
        >
          Shopping <br /> Consultant
          {chat.unread > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
              {chat.unread}
            </span>
          )}
        </button>
      )}
    </>
  );
}
