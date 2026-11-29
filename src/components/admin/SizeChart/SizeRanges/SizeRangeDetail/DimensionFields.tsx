"use client";

import { DIMENSION_TYPES } from "@/src/types/sizeChart";
import { ChevronRight } from "lucide-react";
import { DimensionFieldsProps } from "./types";

const HINT: Record<(typeof DIMENSION_TYPES)[number], string> = {
  Size: "Size header — e.g. S, M, L or 30, 31, 32",
  Length: "Optional — adds a row per length (2D)",
  Depth: "Optional — 3D ranges",
  Angle: "Optional — 3D ranges",
};

/** Size / Length / Depth / Angle boxes — click opens the size picker. */
export default function DimensionFields({
  selection,
  onPick,
}: DimensionFieldsProps) {
  return (
    <div className="grid gap-3">
      {DIMENSION_TYPES.map((d) => {
        const values = selection[d];
        return (
          <div
            key={d}
            className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[6rem_1fr] sm:gap-4"
          >
            <span className="text-sm font-semibold text-secondary sm:text-right">
              {d}
              {d === "Size" && <span className="text-rose-600">*</span>}
            </span>
            <button
              type="button"
              onClick={() => onPick(d)}
              className="group flex min-h-11 w-full items-center gap-2 rounded-lg border border-light-dark bg-white px-3 py-2 text-left transition-colors hover:border-primary/60 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/15"
            >
              {values.length ? (
                <span className="flex flex-1 flex-wrap gap-1.5">
                  {values.map((v) => (
                    <span
                      key={v}
                      className="rounded-md bg-light px-2 py-0.5 text-sm font-medium text-secondary"
                    >
                      {v}
                    </span>
                  ))}
                </span>
              ) : (
                <span className="flex-1 text-sm text-secondary-gary/70">
                  {HINT[d]}
                </span>
              )}
              <ChevronRight className="size-4 shrink-0 text-secondary-gary group-hover:text-primary" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
