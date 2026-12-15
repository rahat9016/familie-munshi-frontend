"use client";

import { getWebSocketUrl } from "@/src/config/envConfig";
import { LOGOUT_EVENT } from "@/src/helpers/auth/session";
import { getValidAccessToken } from "@/src/helpers/axios/axiosInstance";
import { Client, ReconnectionTimeMode, StompHeaders } from "@stomp/stompjs";
import { useEffect, useRef } from "react";

const RECONNECT_DELAY_MS = 2_000;
const MAX_RECONNECT_DELAY_MS = 60_000;

/** CONNECT headers of the logged-in user; undefined when there is no session. */
const bearerHeaders = async (): Promise<StompHeaders | undefined> => {
  const token = await getValidAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : undefined;
};

interface StompSubscriptionOptions<T> {
  destination: string;
  /** Who is connecting. A new value reconnects; empty keeps the socket closed. */
  identity: string;
  /** Defaults to the access token, refreshed first when it has expired. */
  getHeaders?: () => Promise<StompHeaders | undefined>;
  onMessage: (payload: T) => void;
  /**
   * Reload from REST. Called on every connect, because messages sent while
   * disconnected are not replayed, and when the server rejects the socket, so
   * axios can refresh a token that was revoked before its expiry.
   */
  onSync: () => void;
}

/**
 * Receive-only STOMP subscription for as long as the component is mounted.
 * The server closes the socket when the access token expires; the client then
 * reconnects with a fresh one.
 */
export function useStompSubscription<T>({
  destination,
  identity,
  getHeaders = bearerHeaders,
  onMessage,
  onSync,
}: StompSubscriptionOptions<T>) {
  // Latest callbacks, so a re-render never reopens the socket.
  const latest = useRef({ getHeaders, onMessage, onSync });
  useEffect(() => {
    latest.current = { getHeaders, onMessage, onSync };
  });

  useEffect(() => {
    if (!identity) return;

    const client = new Client({
      brokerURL: getWebSocketUrl(),
      reconnectDelay: RECONNECT_DELAY_MS,
      maxReconnectDelay: MAX_RECONNECT_DELAY_MS,
      reconnectTimeMode: ReconnectionTimeMode.EXPONENTIAL,
      beforeConnect: async (c) => {
        try {
          const headers = await latest.current.getHeaders();
          if (headers) c.connectHeaders = headers;
          else void c.deactivate(); // session is gone
        } catch {
          // Refresh failed (maybe offline): this attempt is rejected and the
          // next one tries again. Ending the session is left to axios.
          c.connectHeaders = {};
        }
      },
      onConnect: () => {
        client.subscribe(destination, (message) => {
          let payload: T;
          try {
            payload = JSON.parse(message.body) as T;
          } catch {
            console.error("Ignored a malformed realtime message");
            return;
          }
          latest.current.onMessage(payload);
        });
        latest.current.onSync();
      },
      onStompError: () => latest.current.onSync(),
    });

    // Forced: otherwise the socket stays open until the server acknowledges.
    const disconnect = () => void client.deactivate({ force: true });

    client.activate();
    window.addEventListener(LOGOUT_EVENT, disconnect);
    return () => {
      window.removeEventListener(LOGOUT_EVENT, disconnect);
      disconnect();
    };
  }, [destination, identity]);
}
