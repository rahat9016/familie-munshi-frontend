export const baseURL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.familiemunshi.de/api/v1";

export const getBaseUrl = (): string => {
  return baseURL;
};

/** STOMP endpoint. Defaults to /ws on the API host (https → wss, http → ws). */
export const getWebSocketUrl = (): string =>
  process.env.NEXT_PUBLIC_WS_URL ||
  `${new URL(baseURL).origin.replace(/^http/, "ws")}/ws`;

export const googleClientId =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
