"use client";

import { createLocalStore } from "@/src/utils/createLocalStore";
import { useState } from "react";

const LIMITS = { rail: [80, 320], notes: [160, 640], viewNotes: [160, 900] } as const;
const store = createLocalStore("canvas.layout.v1", { rail: 120, notes: 260, viewNotes: 420 });

type Pane = keyof typeof LIMITS;

/** Widths of the pages rail and the notes column (editing / finished), remembered per browser. */
export function useCanvasLayout() {
  const saved = store.useStore();
  const [live, setLive] = useState<Record<Pane, number>>();
  const widths = live ?? saved;

  return {
    ...widths,
    resize: (pane: Pane, delta: number) =>
      setLive((l) => {
        const now = l ?? saved;
        const [min, max] = LIMITS[pane];
        return { ...now, [pane]: Math.max(min, Math.min(max, now[pane] + delta)) };
      }),
    save: () => {
      if (live) store.setState(() => live);
    },
  };
}
