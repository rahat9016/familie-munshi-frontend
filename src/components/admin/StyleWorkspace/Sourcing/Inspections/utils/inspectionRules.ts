import { BulkAccept, CheckResult, IInspection, INSPECTION_CHECKS } from "@/src/types/styleWorkspace";
import { UserRole } from "@/src/utils/UserRoleEnum";

/** Checkpoint click cycle: not checked → Pass → Marginal → Fail → not checked. */
export const NEXT_RESULT: Record<string, CheckResult> = {
  "": "Pass",
  Pass: "Marginal",
  Marginal: "Fail",
  Fail: "",
};

const results = (i: IInspection) => INSPECTION_CHECKS.map((c) => i.checks[c] ?? "");

export const hasFailedCheck = (i: IInspection) => results(i).includes("Fail");

/**
 * Ready to Ship may turn green when no checkpoint failed and Fabric Quality
 * has been checked (Pass or Marginal). Unchecked ("normal") checkpoints don't
 * block it — e.g. only Fabric Quality green, or all Marginal with one blank.
 */
export const readyToShipBlocker = (i: IInspection): string | null => {
  if (hasFailedCheck(i)) return "A checkpoint failed — clear the failure first.";
  if (!i.checks["Fabric Quality"]) return "Check Fabric Quality first.";
  return null;
};

/** Bulk Accept can be green only when every checkpoint passed and none is blank. */
export const allChecksPassed = (i: IInspection) => results(i).every((r) => r === "Pass");

/** Older records stored a plain on/off flag; it showed as the golden button. */
export const bulkAcceptOf = (i: IInspection): BulkAccept =>
  i.bulkAccept ?? (i.bulkAccepted ? "Conditional" : "");

/** Branch manager click cycle; green is skipped unless every checkpoint passed. */
export const nextBulkAccept = (i: IInspection): BulkAccept => {
  const current = bulkAcceptOf(i);
  if (current === "") return allChecksPassed(i) ? "Accepted" : "Conditional";
  if (current === "Accepted") return "Conditional";
  return "";
};

/**
 * Only branch managers may change Bulk Accept. The app has no dedicated role
 * yet, so the branch account and the admins count as branch managers.
 */
const BRANCH_MANAGER_ROLES: string[] = [UserRole.BRANCH, UserRole.ADMIN, UserRole.SUPER_ADMIN];

export const isBranchManager = (role?: string | null) =>
  !!role && BRANCH_MANAGER_ROLES.includes(role.toUpperCase());

/**
 * Keep the stored flags consistent after the checkpoints change: a failure
 * clears Ready to Ship and Bulk Accept, and green Bulk Accept drops back to
 * blank once a checkpoint is no longer Pass.
 */
export const reconcile = (i: IInspection): Partial<IInspection> => {
  const patch: Partial<IInspection> = {};
  const bulk = bulkAcceptOf(i);
  if (hasFailedCheck(i)) {
    if (i.readyToShip) patch.readyToShip = false;
    if (bulk) patch.bulkAccept = "";
  } else if (bulk === "Accepted" && !allChecksPassed(i)) {
    patch.bulkAccept = "";
  }
  if (readyToShipBlocker(i) && i.readyToShip) patch.readyToShip = false;
  return patch;
};
