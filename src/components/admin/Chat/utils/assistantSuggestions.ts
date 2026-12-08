import { IConversation } from "@/src/types/chat";

/**
 * Chat "Assistant": suggested replies for the admin, picked from the
 * customer's last message. Rule based until an AI service is connected.
 */
const RULES: { match: RegExp; replies: string[] }[] = [
  {
    match: /order|track|deliver|shipping|arriv/i,
    replies: [
      "Thanks for waiting! Could you share your order number so I can check the status?",
      "Your order is on its way — you'll get a tracking link by email shortly.",
    ],
  },
  {
    match: /return|refund|exchange/i,
    replies: [
      "You can return items within 14 days. Start the return from Account → Orders.",
      "Your refund is processed within 5–7 working days after we receive the item.",
    ],
  },
  {
    match: /size|fit|measure/i,
    replies: [
      "Please check the size chart on the product page — tell me your usual size and I'll recommend one.",
      "That style fits true to size. If you're between sizes, take the larger one.",
    ],
  },
  {
    match: /stock|available|restock/i,
    replies: ["Let me check availability for you — which size and colour do you need?"],
  },
];

const GENERAL = [
  "Thanks for reaching out! How can I help you today?",
  "Is there anything else I can help you with?",
];

export const assistantSuggestions = (conversation: IConversation) => {
  const last = [...conversation.messages].reverse().find((m) => m.from === "customer");
  const rule = last && RULES.find((r) => r.match.test(last.text));
  return [...(rule?.replies ?? []), ...GENERAL].slice(0, 3);
};

/** Text for the list preview. */
export const lastMessage = (c: IConversation) => {
  const m = c.messages[c.messages.length - 1];
  if (!m) return "No messages yet";
  return `${m.from === "admin" ? "You: " : m.from === "bot" ? "Assistant: " : ""}${m.text}`;
};
