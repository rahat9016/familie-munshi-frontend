"use client";

import { Ruler } from "lucide-react";
import type { SizeMeasureBadgeProps } from "./types";

const HINTS = {
  "need-height": "Add your height to find your size",
  "full-body": "Step back until your head and feet are in view",
  "arms-away": "Hold your arms a little away from your body",
} as const;

/** Auto-size progress on the live stage. */
export default function SizeMeasureBadge({
  state,
  progress,
  sizeLabel,
  onRemeasure,
  onChangeHeight,
}: SizeMeasureBadgeProps) {
  const base = "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-white";

  if (state === "done") {
    return (
      <span data-testid="size-badge" className={`${base} bg-primary/90 font-semibold`}>
        <Ruler size={12} />
        {sizeLabel ? `Your size: ${sizeLabel}` : "Measured · no size for this item"}
        <button type="button" onClick={onRemeasure} className="ml-1 underline font-normal cursor-pointer">
          Measure again
        </button>
      </span>
    );
  }

  if (state === "measuring") {
    return (
      <span data-testid="size-badge" className={`${base} bg-black/60`}>
        <Ruler size={12} /> Measuring… hold still {Math.round(progress * 100)}%
      </span>
    );
  }

  return (
    <span data-testid="size-badge" className={`${base} bg-amber-600/90`}>
      <Ruler size={12} /> {HINTS[state]}
      {state === "need-height" && onChangeHeight && (
        <button type="button" onClick={onChangeHeight} className="ml-1 underline cursor-pointer">
          Add
        </button>
      )}
    </span>
  );
}
