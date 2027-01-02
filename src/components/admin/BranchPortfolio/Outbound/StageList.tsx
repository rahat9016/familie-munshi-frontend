"use client";

import { cn } from "@/src/lib/utils";
import { StageListProps } from "../types";

const TONE = {
  none: "bg-white",
  green: "bg-emerald-50",
  red: "bg-red-50",
} as const;

/** Numbered order rows of an Outbound tab, each with its own Done. */
export default function StageList({ rows, empty = "Nothing here", testId }: StageListProps) {
  if (!rows.length) {
    return <p className="px-3 py-4 text-center text-xs text-secondary-gary">{empty}</p>;
  }
  return (
    <ol data-testid={testId} className="divide-y divide-amber-300">
      {rows.map((row, i) => (
        <li key={row.key} data-testid="stage-row" data-tone={row.tone ?? "none"} className={cn("flex items-stretch text-sm", TONE[row.tone ?? "none"])}>
          <button
            type="button"
            onClick={row.onOpen}
            disabled={!row.onOpen}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2 px-3 py-1.5 text-left font-semibold text-secondary-dark",
              row.onOpen ? "cursor-pointer hover:underline" : "cursor-default"
            )}
          >
            <span className="w-6 shrink-0 text-right">{i + 1}.</span>
            <span className="truncate">{row.label}</span>
          </button>
          {row.extra}
          {row.onDone && (
            <button
              type="button"
              onClick={row.onDone}
              disabled={row.doneDisabled}
              title={row.doneHint}
              className="cursor-pointer border-l border-amber-300 bg-[#FBE3D6] px-2.5 text-xs font-semibold text-secondary-dark hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {row.doneLabel ?? "Done"}
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}
