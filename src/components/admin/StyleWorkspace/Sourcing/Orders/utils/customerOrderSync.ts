import { ITeamwearOrder } from "@/src/types/teamwearOrder";
import { loadLargeStorage } from "@/src/utils/largeStorage";
import { updateWorkspace } from "../../../hooks/useWorkspaceStore";
import { customerNumberFor, lineKey, linesPatch, newPo } from "./poUtils";

const linesOf = (order: ITeamwearOrder, articleId: string) => {
  const lines: Record<string, number> = {};
  order.lines
    .filter((l) => l.articleId === articleId && l.qty > 0)
    .forEach((l) => {
      const key = lineKey(l.colorway, l.size);
      lines[key] = (lines[key] ?? 0) + l.qty;
    });
  return lines;
};

/**
 * Website Custom-Teamwear order → one Supplier PO per style (Sourcing → Orders).
 * First call creates the PO (customer details, target date, quantities per
 * colorway & size); later calls follow the customer's changes: quantities go
 * up or down with the order, a cancelled order turns the PO red, and the
 * recipient address / warehouse location follow. Removing a
 * cancelled PO is left to the team.
 * `articleIds` must include styles that dropped out of the order since last time.
 * Loads the style data first, so it also works from the website pages.
 */
export const syncTeamwearOrder = async (order: ITeamwearOrder, articleIds: string[]) => {
  await loadLargeStorage();
  const { customer } = order;
  [...new Set(articleIds)].forEach((articleId) =>
    updateWorkspace(articleId, (ws) => {
      const lines = linesOf(order, articleId);
      const total = Object.values(lines).reduce((s, q) => s + q, 0);
      const existing = ws.pos.find((p) => p.orderNumber === order.number);
      if (existing) {
        return {
          pos: ws.pos.map((p) =>
            p.id === existing.id
              ? {
                  ...p,
                  ...linesPatch(lines),
                  cancelled: order.status === "CANCELLED",
                  // The customer may still change where it goes, also once it is in production.
                  recipientAddress: customer.recipientAddress,
                  warehouseLocation: customer.warehouseLocation,
                }
              : p
          ),
        };
      }
      if (order.status === "CANCELLED" || !total) return {};
      const po = newPo(ws.pos, {
        ...linesPatch(lines),
        firstOrderQty: total,
        orderNumber: order.number,
        targetDate: order.targetDate,
        customerNumber: customerNumberFor(ws.pos, { email: customer.email, customerName: customer.name }),
        customerName: customer.name,
        recipientAddress: customer.recipientAddress,
        warehouseLocation: customer.warehouseLocation,
        contactNumber: customer.contactNumber,
        email: customer.email,
      });
      return { pos: [...ws.pos, po] };
    })
  );
};
