"use client";

import { useEffect } from "react";
import { freeLocalStorage } from "../utils/largeStorage";

/**
 * Moves module data saved by earlier versions out of localStorage on any page,
 * since a full localStorage also breaks the cart, wishlist and chat.
 */
export function LocalStorageCleaner() {
  useEffect(() => {
    freeLocalStorage().catch((error) =>
      console.error("Could not move saved data to IndexedDB", error)
    );
  }, []);

  return null;
}
