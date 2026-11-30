import axios from "axios";
import Cookies from "js-cookie";
import { removeAuthCookies } from "../../actions/cookiesAction";
import { getBaseUrl } from "../../config/envConfig";
import { authKey, refreshTokenKey } from "../../constants/auth/storageKey";

const LOGOUT_TIMEOUT_MS = 5000;

const postLogout = (accessToken?: string, refreshToken?: string) =>
  axios.post(
    `${getBaseUrl()}/auth/logout`,
    refreshToken ? { refreshToken } : {},
    {
      timeout: LOGOUT_TIMEOUT_MS,
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    }
  );

/**
 * POST /auth/logout — revoke access + refresh token server-side. Plain axios
 * (not axiosInstance) so a failure can never re-enter logout via the
 * interceptors. Best-effort: errors never block the local logout.
 */
async function revokeSession() {
  const accessToken = Cookies.get(authKey);
  const refreshToken = Cookies.get(refreshTokenKey);
  if (!accessToken && !refreshToken) return;

  try {
    await postLogout(accessToken, refreshToken);
  } catch (error) {
    // Access token expired → refresh once so the revoke is authorised.
    if (!refreshToken || !axios.isAxiosError(error)) return;
    if (error.response?.status !== 401) return;
    try {
      const body = await getNewAccessToken();
      const freshToken: string | undefined = body?.data?.accessToken;
      if (freshToken) await postLogout(freshToken, refreshToken);
    } catch {
      // Refresh token already invalid — nothing left to revoke.
    }
  }
}

/** Upper bound for the whole revoke step (logout call + optional refresh). */
const REVOKE_BUDGET_MS = 8000;

/**
 * Wait for a best-effort step, but never longer than `ms` and never throw —
 * so a hung or failing request can't keep the user on the page.
 */
const settleWithin = (promise: Promise<unknown>, ms: number) =>
  Promise.race([
    promise.catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, ms)),
  ]);

/**
 * Fired on window once the session is cleared. `LogoutHandler` (root layout)
 * handles it: soft-navigates to `redirectTo` and resets app state, so logout
 * never reloads the app.
 */
export const LOGOUT_EVENT = "auth-logout";
export interface LogoutEventDetail {
  redirectTo: string;
}

let logoutPromise: Promise<void> | null = null;

interface LogoutOptions {
  /**
   * false skips the API call — used when the session is already dead
   * (refresh failed), so there is nothing to revoke.
   */
  revoke?: boolean;
  /** Where to land afterwards. User-initiated logout goes home. */
  redirectTo?: string;
}

/**
 * End the session. Concurrent calls (e.g. a burst of failing requests) share
 * one logout; once it finishes the next call starts a fresh one (the app is
 * not reloaded, so module state survives into the next session).
 */
export function logout({ revoke = true, redirectTo = "/" }: LogoutOptions = {}) {
  if (!logoutPromise) {
    logoutPromise = (async () => {
      if (revoke) await settleWithin(revokeSession(), REVOKE_BUDGET_MS);
      clearSession(redirectTo);
    })().finally(() => {
      logoutPromise = null;
    });
  }
  return logoutPromise;
}

function clearSession(redirectTo: string) {
  // Clear client-readable cookies — from here on requests go out as a guest
  // and can't trigger another logout.
  Cookies.remove(authKey);
  Cookies.remove(refreshTokenKey);

  if (typeof window === "undefined") return;

  // Remove user-specific information from localStorage
  localStorage.removeItem("accessToken");

  const event = new CustomEvent<LogoutEventDetail>(LOGOUT_EVENT, {
    detail: { redirectTo },
    cancelable: true,
  });
  // LogoutHandler calls preventDefault(). Unhandled (not mounted) → fall
  // back to a hard navigation, which also resets all state.
  const handled = !window.dispatchEvent(event);
  if (!handled) window.location.href = redirectTo;
}

/**
 * Remove httpOnly auth cookies via server action. Best-effort: a stale action
 * id (after a deploy / HMR) rejects, and that must never surface. Call it
 * after leaving the protected page — the action refreshes the current route.
 */
export function clearServerAuthCookies() {
  return removeAuthCookies().catch(() => undefined);
}

/**
 * POST /auth/refresh-token with the refresh cookie. Uses plain axios (not
 * axiosInstance) so it never re-enters the auth interceptors.
 */
export const getNewAccessToken = async () => {
  const refreshToken = Cookies.get(refreshTokenKey);
  if (!refreshToken) {
    throw new Error("Refresh token expired");
  }

  const response = await axios.post(
    `${getBaseUrl()}/auth/refresh-token`,
    { refreshToken },
    { headers: { "Content-Type": "application/json" } }
  );

  return response.data;
};
