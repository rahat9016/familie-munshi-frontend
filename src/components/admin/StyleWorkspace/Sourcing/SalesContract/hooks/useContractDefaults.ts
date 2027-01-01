"use client";

import { createLocalStore } from "@/src/utils/createLocalStore";
import { DefaultTextKey } from "../utils/salesContractData";

/**
 * Tax / Legal texts saved with "Default": every Sales Contract that has not
 * its own text shows them. null = "Cancel Default" (standard text again).
 */
const store = createLocalStore<Record<DefaultTextKey, string | null>>("salesContractDefaults.v1", {
  tax: null,
  legal: null,
});

export const useContractDefaults = () => store.useStore();

export const setContractDefault = (key: DefaultTextKey, text: string | null) =>
  store.setState((s) => ({ ...s, [key]: text }));
