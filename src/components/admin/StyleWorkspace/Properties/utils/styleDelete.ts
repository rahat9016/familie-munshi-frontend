import { PromoteStatus } from "@/src/types/styleWorkspace";

/** Promote status a style must be in to be deleted (client review 24.12.2026). */
export const STYLE_DELETE_STATUS: PromoteStatus = "Concept";

/**
 * Why the style can't be deleted yet, or undefined when it can: it must be
 * back in Promote Status "Concept" (Demote it first) and no piece may be
 * left in any branch Box (Total Store Qty 0 on every SKU).
 */
export const deleteBlockedReason = (
  createdAt: string | undefined,
  status: PromoteStatus,
  storedPieces: number
) => {
  if (!createdAt) return "Only styles created in Product Development can be deleted.";
  if (status !== STYLE_DELETE_STATUS)
    return `Promote Status is "${status}" — demote the style to "${STYLE_DELETE_STATUS}" to delete it.`;
  if (storedPieces > 0)
    return `${storedPieces} piece(s) are still in branch boxes — Total Store Qty must be 0 on every SKU.`;
};
