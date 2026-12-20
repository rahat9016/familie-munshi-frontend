import { IBranchBox, StockMoveReason } from "@/src/types/branchBox";
import { BoxFormType, StockMoveFormType } from "../Schema";

export const toFormValues = (box?: IBranchBox): BoxFormType => ({
  code: box?.code ?? "",
  name: box?.name ?? "",
  note: box?.note ?? "",
});

/** Next free code in a branch: BOX-001, BOX-002 … */
export const nextBoxCode = (boxes: IBranchBox[]) => {
  const used = boxes.map((b) => Number(/^BOX-(\d+)$/.exec(b.code)?.[1]) || 0);
  return `BOX-${String(Math.max(0, ...used) + 1).padStart(3, "0")}`;
};

export const toStockMoveValues = (reason: StockMoveReason = "PUT_IN"): StockMoveFormType => ({
  reason,
  articleId: "",
  colorway: "",
  size: "",
  qty: 1,
  reference: "",
});

export const shortDateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
