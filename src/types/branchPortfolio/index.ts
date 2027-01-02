/** A line of a branch's Inbound (A, B, C …); its Boxes carry `slot.lineId`. */
export interface IBranchLine {
  id: string;
  branchId: string;
  /** Branch name when the line was made: the first part of its Box names (BD01…). */
  branchName: string;
  name: string;
  createdAt: string;
}

/** A Supplier PO received at the branch (Inbound → Actual TA). */
export interface IReceivedPo {
  id: string;
  branchId: string;
  articleId: string;
  po: string;
  qty: number;
  at: string;
  by: string;
}

/** A received PO waiting in Stow (returned orders join from COST). */
export interface IStowPo {
  id: string;
  branchId: string;
  receivedId: string;
  /** "Style.PO", e.g. 214002.1 */
  label: string;
  qty: number;
  working: boolean;
  at: string;
}

/** Row of the Stow tab: a received PO or a returned order. */
export interface IStowRow {
  key: string;
  kind: "PO" | "RETURN";
  label: string;
  qty: number;
  working: boolean;
  at: string;
  /** Stow PO id or order id. */
  refId: string;
  /** The order's return (kind RETURN). */
  retId?: string;
}
