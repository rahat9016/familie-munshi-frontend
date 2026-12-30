/** Other parts of the shop post a message in the visitor's chat through this event. */
export const CHAT_SEND_EVENT = "support-chat:send";

/** Opens the Shopping Consultant chat and sends `message` (e.g. "Get Price" on a custom design). */
export const sendChatMessage = (message: string) => window.dispatchEvent(new CustomEvent<string>(CHAT_SEND_EVENT, { detail: message }));
