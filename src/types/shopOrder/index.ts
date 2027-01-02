import { IOrder } from "@/src/types/ecommerce/order";

/**
 * Where a shop order is in the branch's Outbound (review 31.12.2026):
 * Store → Package → Shipped → Central → Transport → AWB → Customer → Money.
 */
export const OUTBOUND_STAGES = ["STORE", "PACKAGE", "SHIPPED", "CENTRAL", "TRANSPORT", "AWB", "CUSTOMER", "MONEY", "COMPLETE"] as const;
export type OutboundStage = (typeof OUTBOUND_STAGES)[number];

/** A returned order: Return → Cost → Stow (Inbound) → Pay Back → closed. */
export const RETURN_STAGES = ["RETURN", "COST", "STOW", "PAYBACK", "CLOSED"] as const;
export type ReturnStage = (typeof RETURN_STAGES)[number];

/** One order item, tied to the style SKU it takes out of the Boxes. */
export interface IShopOrderLine {
  /** Empty for products that are not a published style (can't be stored). */
  articleId: string;
  colorway: string;
  size: string;
  qty: number;
  /** Pieces already collected from the Boxes. */
  picked: number;
  /** Boxes the collected pieces came out of. */
  from?: IShopOrderPick[];
}

export interface IShopOrderPick {
  /** Box code, e.g. BD01ARa001. */
  box: string;
  qty: number;
}

/** One order item the customer sends back. */
export interface IShopReturnItem {
  /** Index into the order's `lines` / `items`. */
  lineIndex: number;
  qty: number;
}

export interface IShopOrderReturn {
  id: string;
  /** Items picked in the return; each item's pieces. */
  items: IShopReturnItem[];
  reasons: string;
  rentADressBack: boolean;
  /** Total pieces the customer sends back. */
  qty: number;
  at: string;
  stage: ReturnStage;
  stageAt: string;
  /** Stow: being worked on (light red). */
  working?: boolean;
  /** Pay Back: paid (green, can be removed). */
  paidBack?: boolean;
}

/** An order placed in this browser's shop (demo until the order API exists). */
export interface IShopOrder extends IOrder {
  /** Same order as `items`, with the SKU each item is. */
  lines: IShopOrderLine[];
  /** Branch whose Boxes hold the items; unset = the first branch. */
  branchId?: string;
  stage: OutboundStage;
  stageAt: string;
  /** When every piece was collected (Package: green, first come first). */
  collectedAt?: string;
  printedAt?: string;
  /** Returns, oldest first: an order can be returned in parts. */
  returns?: IShopOrderReturn[];
}
