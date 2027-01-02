import { OrderItemCardProps } from "./types";

/** One order item and the Box it is (or was) in: order number, Box code, Style / Colorway / Size / Pieces. */
export default function OrderItemCard({ orderNumber, box, line, pieces, action }: OrderItemCardProps) {
  return (
    <div data-testid="store-item" className="overflow-hidden rounded-md border-2 border-amber-400">
      <p className="bg-[#FBE3D6] py-1.5 text-center font-bold text-secondary-dark">{orderNumber}</p>
      <p data-testid="store-item-box" className="border-y-2 border-amber-400 py-3 text-center text-lg font-bold">
        {box || <span className="text-sm font-semibold text-secondary-gary">Not collected yet</span>}
      </p>
      <div className="flex items-center justify-between gap-3 p-3 text-sm font-semibold text-secondary-dark">
        <dl className="grid grid-cols-[6rem_1fr] gap-y-0.5">
          <dt>Style:</dt>
          <dd>{line.articleId || "—"}</dd>
          <dt>Colorway:</dt>
          <dd>{line.colorway || "—"}</dd>
          <dt>Size:</dt>
          <dd>{line.size || "—"}</dd>
          <dt>Pieces:</dt>
          <dd>{String(pieces).padStart(2, "0")}</dd>
        </dl>
        {action}
      </div>
    </div>
  );
}
