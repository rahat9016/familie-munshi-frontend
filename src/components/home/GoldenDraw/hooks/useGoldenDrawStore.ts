"use client";

import { createLocalStore, nowIso } from "@/src/utils/createLocalStore";
import { CODE_VALID_MS, GoldenCode, makeCode, normalizeCode } from "../utils/goldenDraw";

export interface DrawAttempt {
  percent: number;
  /** undefined = not answered yet. */
  accepted?: boolean;
  at: string;
  /** Discount code made when accepted. */
  code?: string;
}

interface GoldenDrawState {
  /** `${owner}|${day}` → that day's attempts (owner = account id or "device"). */
  attempts: Record<string, DrawAttempt[]>;
  codes: GoldenCode[];
  /** Running number of the codes made on this device. */
  sequence: number;
}

/**
 * Golden Draw data of this browser. Demo only: a real launch needs the server
 * to draw, count attempts and redeem codes (localStorage can be cleared).
 */
const store = createLocalStore<GoldenDrawState>("goldenDraw.v1", { attempts: {}, codes: [], sequence: 0 });

export const useGoldenDrawStore = () => store.useStore();

export const goldenDrawActions = {
  addAttempt: (key: string, percent: number) =>
    store.setState((s) => ({
      ...s,
      attempts: { ...s.attempts, [key]: [...(s.attempts[key] ?? []), { percent, at: nowIso(), accepted: percent === 0 ? false : undefined }] },
    })),

  answer: (key: string, index: number, accepted: boolean, code?: string) =>
    store.setState((s) => ({
      ...s,
      attempts: { ...s.attempts, [key]: (s.attempts[key] ?? []).map((a, i) => (i === index ? { ...a, accepted, code } : a)) },
    })),

  /** New code for an accepted win; valid for 24 hours. */
  createCode: (percent: number, winner: string): GoldenCode => {
    const s = store.getState();
    const sequence = s.sequence + 1;
    const taken = new Set(s.codes.map((c) => c.code));
    let code = makeCode(sequence);
    while (taken.has(code)) code = makeCode(sequence);
    const now = Date.now();
    const created: GoldenCode = {
      code,
      percent,
      winner,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + CODE_VALID_MS).toISOString(),
    };
    store.setState((st) => ({ ...st, sequence, codes: [created, ...st.codes] }));
    return created;
  },

  /** After payment: the code can't be used again. */
  redeem: (code: string) =>
    store.setState((s) => ({
      ...s,
      codes: s.codes.map((c) => (c.code === normalizeCode(code) && !c.redeemedAt ? { ...c, redeemedAt: nowIso() } : c)),
    })),

  getCodes: () => store.getState().codes,
};
