import { ISupplierPo } from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";

/** Key of one Style SKU cell in `ISupplierPo.lines`. */
export const lineKey = (colorway: string, size: string) => `${colorway}|${size}`;

const sum = (values: number[]) => values.reduce((s, v) => s + v, 0);

/** Order Qty: the sum of the PO's SKU lines, or the stored number for older POs. */
export const orderQtyOf = (po: ISupplierPo) => (po.lines ? sum(Object.values(po.lines)) : po.orderQty);

/** Change since the customer's first order: +20 / -15 / 0. */
export const extensionOf = (po: ISupplierPo) =>
  po.firstOrderQty === undefined ? 0 : orderQtyOf(po) - po.firstOrderQty;

export const formatExtension = (n: number) => (n > 0 ? `+${n}` : String(n));

/** POs that still count: a cancelled customer order no longer adds to totals or SKUs. */
export const livePos = (pos: ISupplierPo[]) => pos.filter((p) => !p.cancelled);

/** Total Order Qty per SKU cell from every live PO. */
export const poQtyBySku = (pos: ISupplierPo[]) => {
  const totals: Record<string, number> = {};
  livePos(pos).forEach((po) =>
    Object.entries(po.lines ?? {}).forEach(([key, qty]) => {
      totals[key] = (totals[key] ?? 0) + qty;
    })
  );
  return totals;
};

/** Order Qty per colorway of one PO, only colorways that were ordered. */
export const qtyByColorway = (po: ISupplierPo) => {
  const totals: Record<string, number> = {};
  Object.entries(po.lines ?? {}).forEach(([key, qty]) => {
    if (!qty) return;
    const colorway = key.slice(0, key.indexOf("|"));
    totals[colorway] = (totals[colorway] ?? 0) + qty;
  });
  return totals;
};

export const nextPoNumber = (pos: ISupplierPo[]) => String(Math.max(0, ...pos.map((p) => Number(p.po) || 0)) + 1);

const norm = (v?: string) => (v ?? "").trim().toLowerCase();

/** Same customer: same email, or same name. */
const sameCustomer = (a: { email?: string; customerName?: string }, b: { email?: string; customerName?: string }) =>
  (!!norm(a.email) && norm(a.email) === norm(b.email)) ||
  (!!norm(a.customerName) && norm(a.customerName) === norm(b.customerName));

/**
 * Customer Number in this style: a customer who ordered before keeps their
 * number; a new one gets the next (1, 2, 3…, by order of first order).
 */
export const customerNumberFor = (
  pos: ISupplierPo[],
  who: { email?: string; customerName?: string },
  selfId?: string
) => {
  if (!norm(who.email) && !norm(who.customerName)) return undefined;
  const others = pos.filter((p) => p.id !== selfId);
  const known = others.find((p) => p.customerNumber && sameCustomer(p, who));
  if (known) return known.customerNumber;
  // Already numbered (e.g. the email was added after the name): keep it.
  const own = pos.find((p) => p.id === selfId)?.customerNumber;
  if (own && !others.some((p) => p.customerNumber === own)) return own;
  return String(Math.max(0, ...others.map((p) => Number(p.customerNumber) || 0)) + 1);
};

/** Distinct customers with a live PO — "Number of Customer POs". */
export const customerPoCount = (pos: ISupplierPo[]) =>
  new Set(livePos(pos).map((p) => p.customerNumber).filter(Boolean)).size;

export const newPo = (pos: ISupplierPo[], extra: Partial<ISupplierPo> = {}): ISupplierPo => ({
  id: newLocalId("po"),
  po: nextPoNumber(pos),
  targetDate: "",
  confirmedDate: "",
  actualTa: "",
  orderQty: 0,
  orderExtension: 0,
  ...extra,
});

/** New SKU lines → the fields to store (Order Qty kept equal to their sum). */
export const linesPatch = (lines: Record<string, number>) => ({ lines, orderQty: sum(Object.values(lines)) });
