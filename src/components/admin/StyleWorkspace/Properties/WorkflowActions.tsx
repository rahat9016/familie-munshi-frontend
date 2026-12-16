"use client";

import { cn } from "@/src/lib/utils";
import { IStyleProperties } from "@/src/types/styleProperties";
import { PromoteStatus } from "@/src/types/styleWorkspace";
import { toast } from "react-toastify";
import { blockedReason, WORKFLOW_ACTIONS, WorkflowAction } from "./utils/workflow";

/** Promote · Demote · Cancel · Re-activate · Transfer · Approve. */
export default function WorkflowActions({ p, status, onAction }: { p: IStyleProperties; status: PromoteStatus; onAction: (action: WorkflowAction) => void }) {
  const pressed: Partial<Record<WorkflowAction, string>> = {
    ...(p.cancelled && { Cancel: "border-red-800 bg-red-800 text-white" }),
    ...(p.transferring && { Transfer: "border-amber-400 bg-amber-400 text-secondary" }),
    ...(p.approved && { Approve: "border-emerald-600 bg-emerald-600 text-white" }),
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      {WORKFLOW_ACTIONS.map((action) => {
        const reason = blockedReason(action, p, status);
        return (
          <button
            key={action}
            type="button"
            title={reason}
            aria-disabled={!!reason}
            aria-pressed={action in pressed}
            onClick={() => (reason ? toast.info(reason) : onAction(action))}
            className={cn(
              "h-9 rounded-lg border px-3 text-sm font-medium transition-colors",
              pressed[action] ?? "border-orange-300 bg-[#FEF9E7] text-secondary",
              reason ? "cursor-not-allowed" : "cursor-pointer hover:brightness-95",
              reason && !pressed[action] && "opacity-45"
            )}
          >
            {action}
          </button>
        );
      })}
    </div>
  );
}
