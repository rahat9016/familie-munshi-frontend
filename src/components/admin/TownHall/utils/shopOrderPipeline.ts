import { returnsOf } from "@/src/components/home/MyOrders/hooks/useShopOrders";
import { IShopOrder, OUTBOUND_STAGES, RETURN_STAGES } from "@/src/types/shopOrder";
import { OrderPipelineRow, PipelineStage, PipelineState } from "@/src/types/dashboard/townHall";

const FORWARD: PipelineStage[] = ["store", "package", "shipped", "central", "transport", "awb", "customer", "money"];
const BACK: PipelineStage[] = ["return", "cost", "stow", "payBack"];

const stateAt = (i: number, current: number): PipelineState => (i < current ? "done" : i === current ? "progress" : "idle");

/** A shop order as a Daily Order Pipeline row (review 31.12.2026: new orders show up here). */
export const shopOrderRow = (o: IShopOrder, branch: string): OrderPipelineRow => {
  const forward = OUTBOUND_STAGES.indexOf(o.stage);
  // The latest return is the one in progress.
  const ret = returnsOf(o).at(-1);
  const back = ret ? RETURN_STAGES.indexOf(ret.stage) + (ret.stage === "PAYBACK" && ret.paidBack ? 1 : 0) : -1;
  const picked = o.lines.some((l) => l.picked > 0);
  const created = new Date(o.createdAt);
  return {
    branch,
    date: `${String(created.getDate()).padStart(2, "0")}.${String(created.getMonth() + 1).padStart(2, "0")}`,
    dailyOrderList: o.orderNumber,
    ...(Object.fromEntries(FORWARD.map((key, i) => [key, stateAt(i, forward)])) as Record<PipelineStage, PipelineState>),
    ...Object.fromEntries(BACK.map((key, i) => [key, back < 0 ? "idle" : stateAt(i, back)])),
    address: "done",
    sample: o.collectedAt ? "done" : picked ? "progress" : "idle",
    priority: "Normal",
  };
};
