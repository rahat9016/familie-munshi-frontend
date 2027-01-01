"use client";

import { cn } from "@/src/lib/utils";
import { DrawPanelProps } from "./types";
import WinnerForm from "./Form/WinnerForm";
import { ATTEMPTS_PER_DAY, timeLeft } from "./utils/goldenDraw";

const ORDINAL = ["1st", "2nd", "3rd"];

/** Right side: attempt tabs, the won discount, Yes / No, and the code. */
export default function DrawPanel({
  attempts,
  shownIndex,
  onShowAttempt,
  asking,
  onAnswer,
  askName,
  onName,
  code,
  now,
  blockedReason,
}: DrawPanelProps) {
  const shown = shownIndex === null ? undefined : attempts[shownIndex];
  const codeValid = code && Date.parse(code.expiresAt) > now && !code.redeemedAt;

  return (
    <div data-testid="draw-panel" className="w-full max-w-sm space-y-4">
      <div role="tablist" aria-label="Attempts" className="grid grid-cols-3 overflow-hidden rounded-md bg-amber-500 text-xs font-semibold text-white">
        {Array.from({ length: ATTEMPTS_PER_DAY }, (_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={shownIndex === i}
            disabled={!attempts[i]}
            onClick={() => onShowAttempt(i)}
            className={cn(
              "px-2 py-2 transition-colors cursor-pointer disabled:cursor-default disabled:opacity-70",
              shownIndex === i ? "bg-amber-700" : "hover:bg-amber-600"
            )}
          >
            {ORDINAL[i]} Attempt
          </button>
        ))}
      </div>

      <div data-testid="win-box" className="rounded-2xl border-2 border-secondary/70 bg-indigo-50 px-4 py-6 text-center">
        <p className="text-sm font-medium text-amber-600">Your Winning Discount</p>
        <p data-testid="win-value" className="mt-2 min-h-16 text-6xl font-light text-green-500">
          {shown ? `${shown.percent}%` : ""}
        </p>
        {shown && shown.accepted === false && (
          <p className="text-xs text-muted-foreground">{shown.percent === 0 ? "No discount this time" : "Declined"}</p>
        )}
        {shown?.accepted && <p className="text-xs font-medium text-green-700">Accepted</p>}
      </div>

      {asking && (
        <div className="space-y-2 text-center">
          <p className="text-sm font-medium text-secondary">Do you accept this Discount?</p>
          <div className="flex justify-center gap-3">
            <button type="button" onClick={() => onAnswer(true)} className="min-w-20 rounded-md border-2 border-amber-500 px-4 py-1.5 text-lg text-amber-600 hover:bg-amber-50 cursor-pointer">
              Yes
            </button>
            <button type="button" onClick={() => onAnswer(false)} className="min-w-20 rounded-md border-2 border-amber-500 px-4 py-1.5 text-lg text-amber-600 hover:bg-amber-50 cursor-pointer">
              No
            </button>
          </div>
        </div>
      )}

      {askName && <WinnerForm onSubmit={onName} />}

      <dl data-testid="code-box" className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-2 text-sm">
        <dt className="text-secondary">Discount Code:</dt>
        <dd data-testid="discount-code" className="min-h-8 rounded-md border border-amber-400 px-2 py-1 text-center font-mono font-semibold tracking-wide text-secondary select-all">
          {codeValid ? code.code : ""}
        </dd>
        <dt className="text-secondary">Winner:</dt>
        <dd className="min-h-8 truncate rounded-md border border-amber-400 px-2 py-1 text-center">{codeValid ? code.winner : ""}</dd>
        <dt className="text-secondary">Validity:</dt>
        <dd className="min-h-8 rounded-md border border-amber-400 px-2 py-1 text-center">
          {codeValid ? `24 Hours · ${timeLeft(code.expiresAt, now)} left` : ""}
        </dd>
      </dl>
      {codeValid && <p className="text-xs text-muted-foreground">Use the code once in My Bag within 24 hours.</p>}
      {blockedReason && <p className="text-xs font-medium text-amber-700">{blockedReason}</p>}
    </div>
  );
}
