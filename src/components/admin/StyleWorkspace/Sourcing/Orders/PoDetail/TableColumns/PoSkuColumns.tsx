import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { Checkbox } from "@/src/components/ui/checkbox";
import { cn } from "@/src/lib/utils";
import { PoSkuRow } from "../../types";

type Column = CommentGridColumn<PoSkuRow>;

const yesNo = (value: boolean) => (value ? "Yes" : "No");

const text = (key: keyof PoSkuRow, header: string, minWidth: string, accent = false, align?: Column["align"]): Column => ({
  key,
  header,
  minWidth,
  align,
  filterValue: (r) => String(r[key]),
  render: (r) => <span className={cn("text-xs", accent ? "text-primary" : "text-secondary")}>{String(r[key])}</span>,
});

/** Only whole, non-negative numbers can be typed. */
const toQty = (value: string) => Math.max(0, Math.round(Number(value.replace(/[^\d]/g, "")) || 0));

export const GetPoSkuColumns = ({ onQty }: { onQty: (row: PoSkuRow, qty: number) => void }): Column[] => [
  {
    key: "active",
    header: "Active",
    minWidth: "min-w-20",
    align: "center",
    filterValue: (r) => yesNo(r.active),
    render: (r) => <Checkbox checked={r.active} disabled aria-label={`${r.styleSku} active`} />,
  },
  text("styleSku", "Style SKU", "min-w-40", true),
  text("marketingName", "Colorway Marketing Name", "min-w-40", true),
  {
    key: "colorwayActive",
    header: "Active",
    minWidth: "min-w-20",
    align: "center",
    filterValue: (r) => yesNo(r.colorwayActive),
    render: (r) => <Checkbox checked={r.colorwayActive} disabled aria-label={`Colorway ${r.colorway} active`} />,
  },
  text("size", "Size", "min-w-20"),
  {
    key: "poQty",
    header: "Total Order Qty",
    minWidth: "min-w-32",
    align: "center",
    filterValue: (r) => String(r.poQty),
    render: (r) => (
      <InlineTextCell
        numeric
        align="center"
        value={String(r.poQty)}
        ariaLabel={`Total Order Qty ${r.styleSku}`}
        className="text-sm font-semibold"
        onCommit={(v) => onQty(r, toQty(v))}
      />
    ),
  },
  text("variantSample", "Variant # Sample", "min-w-32"),
  text("variantProduction", "Variant # Production", "min-w-32"),
  text("storeQty", "Total Store Qty", "min-w-28", false, "right"),
];
