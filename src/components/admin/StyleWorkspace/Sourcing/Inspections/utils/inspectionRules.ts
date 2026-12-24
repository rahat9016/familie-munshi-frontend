import { BulkAccept, CheckResult, IInspection, INSPECTION_CHECKS, ReadyToShip } from "@/src/types/styleWorkspace";
import { SUPER_ADMIN_ROLE } from "@/src/constants/auth/permissions";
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
 * Ready to Ship may turn green when no checkpoint failed and either Fabric
 * Quality has been checked (Pass or Marginal) or only one checkpoint is
 * still blank. Unchecked ("normal") checkpoints don't block it — e.g. only
 * Fabric Quality green, or all Marginal with any one blank (review 10.12.26).
 */
export const readyToShipBlocker = (i: IInspection): string | null => {
  if (hasFailedCheck(i)) return "A checkpoint failed — clear the failure first.";
  const blanks = results(i).filter((r) => !r).length;
  if (!i.checks["Fabric Quality"] && blanks > 1) return "Check Fabric Quality first.";
  return null;
};

/** Older records stored a plain on/off flag; it showed as green. */
export const readyOf = (i: IInspection): ReadyToShip => i.ready ?? (i.readyToShip ? "Green" : "");

/** Ready to Ship click cycle: blank → green → golden → blank. */
export const nextReady = (i: IInspection): ReadyToShip => {
  const current = readyOf(i);
  return current === "" ? "Green" : current === "Green" ? "Golden" : "";
};

/** Stored fields for a Ready to Ship value (keeps the legacy flag in step). */
export const readyPatch = (ready: ReadyToShip) => ({ ready, readyToShip: ready !== "" });

/** Colorways ticked in Passed Colorways (FGI). */
export const passedColorwaysOf = (i: IInspection) =>
  i.passedColorways ?? (i.state === "PASSED" && i.colorway ? [i.colorway] : []);

/** Bulk Accept can be green only when every checkpoint passed and none is blank. */
export const allChecksPassed = (i: IInspection) => results(i).every((r) => r === "Pass");

/** Older records stored a plain on/off flag; it showed as the golden button. */
export const bulkAcceptOf = (i: IInspection): BulkAccept =>
  i.bulkAccept ?? (i.bulkAccepted ? "Conditional" : "");

/**
 * Bulk Accept click cycle (4 options): no colour → green → golden → red →
 * no colour. Green is skipped unless every checkpoint passed and the user
 * may approve (branch manager or super admin). Only golden has a comment.
 */
export const nextBulkAccept = (i: IInspection, canApprove: boolean): BulkAccept => {
  const current = bulkAcceptOf(i);
  if (current === "") return canApprove && allChecksPassed(i) ? "Accepted" : "Conditional";
  if (current === "Accepted") return "Conditional";
  if (current === "Conditional") return "Rejected";
  return "";
};

/** Box colour of a Bulk Accept value ("" = no colour). */
export const BULK_TONE: Record<BulkAccept, "" | "Green" | "Golden" | "Red"> = {
  "": "",
  Accepted: "Green",
  Conditional: "Golden",
  Rejected: "Red",
};

/**
 * Only branch managers and super admins may turn Bulk Accept green. The app has no dedicated role
 * yet, so the branch account and the admins count as branch managers —
 * including the backend's super admin (SYS_SUPER_ADMIN).
 */
const BRANCH_MANAGER_ROLES: string[] = [UserRole.BRANCH, UserRole.ADMIN, UserRole.SUPER_ADMIN, SUPER_ADMIN_ROLE];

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
    if (readyOf(i)) Object.assign(patch, readyPatch(""));
    if (bulk) patch.bulkAccept = "";
  } else if (bulk === "Accepted" && !allChecksPassed(i)) {
    patch.bulkAccept = "";
  }
  if (readyToShipBlocker(i) && readyOf(i)) Object.assign(patch, readyPatch(""));
  return patch;
};
