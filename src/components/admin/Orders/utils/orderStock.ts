import { deliverFromBoxes } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import { findStyleSku } from "@/src/components/admin/StyleWorkspace/hooks/useWorkspaceStore";
import { IOrder, IOrderItem } from "@/src/types/ecommerce/order";

/** The style SKU an order line is for: its variant id, or a "styleSku" attribute. */
const skuOf = (item: IOrderItem) =>
  findStyleSku(item.variantId ?? "") ?? findStyleSku(item.attributes?.styleSku ?? "");

export interface DeliveryStockResult {
  /** Pieces taken out of Boxes. */
  taken: number;
  /** Pieces of style SKUs that no Box held. */
  short: number;
  /** Lines that are not a style SKU (nothing to take). */
  unmatched: number;
}

/**
 * Order delivered: its pieces leave the branches' Boxes, so the styles'
 * "Total Store Qty" goes down at once (client review 20.12.2026).
 */
export const takeDeliveredStock = (order: IOrder, by: string): DeliveryStockResult =>
  order.items.reduce<DeliveryStockResult>(
    (r, item) => {
      const found = skuOf(item);
      if (!found) return { ...r, unmatched: r.unmatched + 1 };
      const { articleId, sku } = found;
      const short = deliverFromBoxes({ articleId, colorway: sku.colorway, size: sku.size }, item.quantity, order.orderNumber, by);
      return { ...r, taken: r.taken + item.quantity - short, short: r.short + short };
    },
    { taken: 0, short: 0, unmatched: 0 }
  );
