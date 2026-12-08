import { IConversation } from "@/src/types/chat";

const at = (h: number) => new Date(Date.UTC(2026, 11, 8, 12) - h * 3_600_000).toISOString();

export const SEED_CONVERSATIONS: IConversation[] = [
  {
    id: "conv-seed-1",
    customerName: "Alexander Weiß",
    customerEmail: "alexander.weiss@example.com",
    status: "open",
    unreadForAdmin: 1,
    unreadForCustomer: 0,
    updatedAt: at(1),
    messages: [
      { id: "m1", from: "customer", text: "Hi, where is my order FM-10293? It was supposed to arrive yesterday.", createdAt: at(1.2) },
      { id: "m2", from: "bot", text: "Thanks! A team member will reply here shortly.", createdAt: at(1.2) },
      { id: "m3", from: "customer", text: "Order number is FM-10293.", createdAt: at(1) },
    ],
  },
  {
    id: "conv-seed-2",
    customerName: "Mirijam Kuen",
    customerEmail: "mirijam@example.com",
    status: "closed",
    unreadForAdmin: 0,
    unreadForCustomer: 0,
    updatedAt: at(28),
    messages: [
      { id: "m4", from: "customer", text: "Do you have the Floral Maxi Dress in size M?", createdAt: at(30) },
      { id: "m5", from: "admin", text: "Yes, size M is back in stock — you can order it now.", author: "Support", createdAt: at(28) },
    ],
  },
];
