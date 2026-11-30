"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import {
  clearServerAuthCookies,
  LOGOUT_EVENT,
  LogoutEventDetail,
} from "../helpers/auth/session";
import { clearAuth } from "../lib/redux/features/auth/authSlice";
import { clearRolePermissions } from "../lib/redux/features/permission/permissionSlice";
import { clearRbacPermissions } from "../lib/redux/features/rbac/rbacSlice";
import { useAppDispatch } from "../lib/redux/hooks";

/**
 * Finishes a logout without reloading the app (see `logout()`):
 *  1. soft-navigate to the redirect target;
 *  2. once the old page has unmounted, drop user state + cached queries.
 * Resetting before leaving would make guards on the old page (e.g.
 * AdminAccessGuard) redirect to /auth/login mid-navigation.
 * Device-level state (cart, wishlist, trial room) is kept, as before.
 */
export function LogoutHandler() {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  // Path the logout started on; cleanup runs once we've left it.
  const leavingPath = useRef<string | null>(null);

  const resetSessionState = useCallback(() => {
    dispatch(clearAuth());
    dispatch(clearRolePermissions());
    dispatch(clearRbacPermissions());
    queryClient.clear();
    // UserFetcher re-reads the (now removed) token cookie.
    window.dispatchEvent(new Event("auth-token-updated"));
    void clearServerAuthCookies();
  }, [dispatch, queryClient]);

  useEffect(() => {
    const onLogout = (event: Event) => {
      event.preventDefault(); // handled → no hard-reload fallback
      const { redirectTo } = (event as CustomEvent<LogoutEventDetail>).detail;
      const current = window.location.pathname;

      if (new URL(redirectTo, window.location.href).pathname === current) {
        resetSessionState();
        return;
      }
      leavingPath.current = current;
      router.replace(redirectTo);
    };

    window.addEventListener(LOGOUT_EVENT, onLogout);
    return () => window.removeEventListener(LOGOUT_EVENT, onLogout);
  }, [router, resetSessionState]);

  useEffect(() => {
    if (leavingPath.current === null || pathname === leavingPath.current) {
      return;
    }
    leavingPath.current = null;
    resetSessionState();
  }, [pathname, resetSessionState]);

  return null;
}
