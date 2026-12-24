"use client";

import { commentText } from "@/src/components/shared/CellComment/commentColors";
import { cn } from "@/src/lib/utils";
import { IInspection, INSPECTION_CHECKS, InspectionCheck } from "@/src/types/styleWorkspace";
import DOMPurify from "dompurify";
import { Lock, MessageSquareText, RotateCcw } from "lucide-react";
import SectionCard from "../../shared/SectionCard";
import StatusPill from "../../shared/StatusPill";
import { BULK_TONE, bulkAcceptOf, hasFailedCheck, readyOf, readyToShipBlocker } from "./utils/inspectionRules";

/** Ready to Ship / Bulk Accept: blank, golden, green — light red (pink) while a checkpoint failed. */
const BOX: Record<string, string> = {
  Red: "bg-rose-200 text-rose-800",
  /** Bulk Accept picked red (not a failed checkpoint). */
  Rot: "bg-rose-500 text-white",
  Green: "bg-emerald-500 text-white",
  Golden: "bg-amber-300 text-secondary",
  "": "bg-light text-secondary",
};

const TONE: Record<string, string> = {
  Pass: "bg-emerald-500 text-white",
  Marginal: "bg-amber-400 text-secondary",
  Fail: "bg-rose-500 text-white",
  "": "bg-light text-secondary",
};

interface QualityCheckpointsProps {
  inspection: IInspection;
  canBulkAccept: boolean;
  onCycle: (check: InspectionCheck) => void;
  onCycleReady: () => void;
  onCycleBulk: () => void;
  onEditBulkComment: () => void;
  onResetBulkComment: () => void;
}

/** Checkpoint buttons + Ready to Ship / Bulk Accept for one Article-PO-Color. */
export default function QualityCheckpoints({
  inspection,
  canBulkAccept,
  onCycle,
  onCycleReady,
  onCycleBulk,
  onEditBulkComment,
  onResetBulkComment,
}: QualityCheckpointsProps) {
  const failed = hasFailedCheck(inspection);
  const readyBlocker = readyToShipBlocker(inspection);
  const bulk = bulkAcceptOf(inspection);
  const ready = readyOf(inspection);
  const readyTone = failed ? "Red" : ready;
  const bulkTone = failed ? "Red" : bulk === "Rejected" ? "Rot" : BULK_TONE[bulk];
  const readyLocked = failed || (!!readyBlocker && !ready);
  const comment = inspection.bulkComment;
  const hasComment = !!comment && (!!commentText(comment.html) || !!comment.color);

  return (
    <SectionCard
      title={`Quality checkpoints · ${inspection.articlePoColor}`}
      actions={<StatusPill value={inspection.state} />}
      bodyClassName="space-y-4 p-4"
    >
      <p className="text-xs text-secondary-gary">Click a checkpoint to cycle Pass → Marginal → Fail → not checked.</p>
      <div className="flex flex-wrap gap-2">
        {INSPECTION_CHECKS.map((c) => {
          const v = inspection.checks[c] ?? "";
          return (
            <button
              key={c}
              type="button"
              onClick={() => onCycle(c)}
              className={cn("cursor-pointer rounded-md px-3 py-2 text-sm font-semibold shadow-sm transition-colors", TONE[v])}
            >
              {c}
              {v && <span className="ml-1 text-xs opacity-80">· {v}</span>}
            </button>
          );
        })}
      </div>

      <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-[minmax(0,22rem)_1fr]">
        <button
          type="button"
          onClick={onCycleReady}
          aria-disabled={readyLocked}
          title={
            failed
              ? "A checkpoint failed — Ready to Ship stays red until the failure is cleared."
              : readyBlocker && !ready
                ? readyBlocker
                : "Click to change: green → golden → blank"
          }
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-md py-2.5 text-base font-semibold sm:col-start-1",
            BOX[readyTone],
            failed ? "cursor-not-allowed" : readyLocked ? "cursor-not-allowed opacity-70" : "cursor-pointer"
          )}
        >
          {failed && <Lock className="size-3.5 opacity-70" />}
          Ready to Ship
        </button>

        <button
          type="button"
          onClick={onCycleBulk}
          disabled={failed}
          title={
            failed
              ? "A checkpoint failed — Bulk Accept stays red until the failure is cleared."
              : canBulkAccept
                ? "Click to change: green (all checkpoints passed) → golden → red → no colour"
                : "Click to change: golden → red → no colour. Only a branch manager or super admin can make it green."
          }
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-md py-2.5 text-base font-semibold sm:col-start-1",
            BOX[bulkTone],
            failed ? "cursor-not-allowed" : "cursor-pointer"
          )}
        >
          {failed && <Lock className="size-3.5 opacity-70" />}
          Bulk Accept
        </button>

        {/* Golden Bulk Accept keeps its details next to it; green and red have none. */}
        {bulk === "Conditional" && !failed && (
          <div
            className="flex min-h-11 items-start gap-2 rounded-md border border-light-dark px-3 py-2 sm:col-start-2 sm:row-start-2"
            style={{ backgroundColor: comment?.color || undefined }}
          >
            {hasComment && commentText(comment.html) ? (
              <div
                className="prose prose-sm min-w-0 flex-1 max-w-none text-sm text-secondary [overflow-wrap:anywhere]"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(comment.html) }}
              />
            ) : (
              <p className="flex-1 text-sm text-secondary-gary">Add the bulk accept details…</p>
            )}
            <div className="flex shrink-0 gap-1">
              <button
                type="button"
                onClick={onEditBulkComment}
                className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-primary hover:bg-white/60"
              >
                <MessageSquareText className="size-3.5" /> Edit Comment
              </button>
              {hasComment && (
                <button
                  type="button"
                  onClick={onResetBulkComment}
                  className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-primary hover:bg-white/60"
                >
                  <RotateCcw className="size-3.5" /> Reset Comment
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
