import { returnableOf } from "@/src/components/home/MyOrders/hooks/useShopOrders";
import { IShopOrder, IShopReturnItem } from "@/src/types/shopOrder";
import { ReturnFormType } from "../Schema";
import { ReturnChoice } from "../types";

export const emptyReturn = (): ReturnFormType => ({ items: [], reasons: "", rentADressBack: false, qty: 1 });

/** The order's items with the pieces still returnable. */
export const returnChoices = (order: IShopOrder): ReturnChoice[] => {
  const left = returnableOf(order);
  return order.lines.map((line, lineIndex) => {
    const item = order.items[lineIndex];
    return {
      lineIndex,
      name: item?.name ?? line.articleId,
      image: item?.image ?? "",
      sku: line.articleId ? [line.articleId, line.colorway, line.size].filter(Boolean).join(" · ") : "",
      ordered: line.qty,
      left: left[lineIndex] ?? 0,
    };
  });
};

export const piecesLeft = (choices: ReturnChoice[]) => choices.reduce((s, c) => s + c.left, 0);

export type ReturnError = { field: "qty" | `items.${number}.qty`; message: string };

/**
 * Form → the return's items. An item with a Qty keeps it; the rest of the
 * total Quantity is spread over the items without one, up to what each has left.
 */
export const toReturnItems = (
  values: ReturnFormType,
  choices: ReturnChoice[]
): { items: IShopReturnItem[] } | { error: ReturnError } => {
  const leftOf = (i: number) => choices.find((c) => c.lineIndex === i)?.left ?? 0;
  for (const [n, item] of values.items.entries()) {
    if (item.qty && item.qty > leftOf(item.lineIndex)) {
      return { error: { field: `items.${n}.qty`, message: `At most ${leftOf(item.lineIndex)}` } };
    }
  }
  const typed = values.items.reduce((s, i) => s + (i.qty ?? 0), 0);
  const blank = values.items.filter((i) => !i.qty);
  const most = typed + blank.reduce((s, i) => s + leftOf(i.lineIndex), 0);
  const least = typed + blank.length;
  if (values.qty < least) return { error: { field: "qty", message: `At least ${least}` } };
  if (values.qty > most) return { error: { field: "qty", message: `At most ${most}` } };

  let rest = values.qty - typed;
  const items = values.items.map((item, n) => {
    if (item.qty) return { lineIndex: item.lineIndex, qty: item.qty };
    // Each blank item gets 1, then as many as it has left while pieces remain.
    const others = blank.filter((b) => values.items.indexOf(b) > n).length;
    const qty = Math.min(leftOf(item.lineIndex), rest - others);
    rest -= qty;
    return { lineIndex: item.lineIndex, qty };
  });
  return { items };
};
