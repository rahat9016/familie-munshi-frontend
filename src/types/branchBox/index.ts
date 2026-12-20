/** One colorway + size of a style lying in a Box. */
export interface IBoxItem {
  articleId: string;
  colorway: string;
  size: string;
  qty: number;
}

/** A storage Box of a branch. */
export interface IBranchBox {
  id: string;
  branchId: string;
  code: string;
  name: string;
  note: string;
  items: IBoxItem[];
  createdAt: string;
  createdBy: string;
  /** Table-only column key (row actions), never stored. */
  actions?: string;
}

/**
 * Why pieces went in or out of a Box.
 * PUT_IN / RETURN add pieces; DELIVERY / TAKE_OUT remove them.
 */
export const STOCK_MOVE_REASONS = ["PUT_IN", "RETURN", "DELIVERY", "TAKE_OUT"] as const;
export type StockMoveReason = (typeof STOCK_MOVE_REASONS)[number];

export const STOCK_MOVE_LABEL: Record<StockMoveReason, string> = {
  PUT_IN: "Put in",
  RETURN: "Customer return",
  DELIVERY: "Delivered to customer",
  TAKE_OUT: "Take out",
};

/** +1 adds to the Box, -1 takes out of it. */
export const STOCK_MOVE_SIGN: Record<StockMoveReason, 1 | -1> = {
  PUT_IN: 1,
  RETURN: 1,
  DELIVERY: -1,
  TAKE_OUT: -1,
};

/** One change of a Box's stock (the log the SKU totals can be checked against). */
export interface IStockMove {
  id: string;
  boxId: string;
  branchId: string;
  articleId: string;
  colorway: string;
  size: string;
  /** Signed: positive went in, negative went out. */
  qty: number;
  reason: StockMoveReason;
  /** Order number, delivery note … */
  reference: string;
  at: string;
  by: string;
}

/** Key of one SKU (style + colorway + size). */
export const skuStockKey = (p: { articleId: string; colorway: string; size: string }) =>
  `${p.articleId}|${p.colorway}|${p.size}`;
