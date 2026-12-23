import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { cn } from "@/src/lib/utils";
import { ISupplierPo } from "@/src/types/styleWorkspace";
import { ExternalLink, Trash2 } from "lucide-react";
import { shortDate } from "../../../utils/workspaceUtils";
import DateCell from "../DateCell";
import { extensionOf, formatExtension, orderQtyOf } from "../utils/poUtils";

type Column = CommentGridColumn<ISupplierPo>;

export interface SupplierPoRowActions {
  onOpen: (po: ISupplierPo) => void;
  onPatch: (po: ISupplierPo, patch: Partial<ISupplierPo>) => void;
  onDelete?: (po: ISupplierPo) => void;
}

/** A cancelled customer order stays red until the team deletes its PO. */
const red = (r: ISupplierPo) => r.cancelled && "bg-rose-100 text-rose-800";

const text = (key: keyof ISupplierPo, header: string, minWidth: string): Column => ({
  key,
  header,
  minWidth,
  filterValue: (r) => String(r[key] ?? ""),
  cellClassName: red,
  render: (r) => <span className="text-xs [overflow-wrap:anywhere]">{String(r[key] ?? "")}</span>,
});

const date = (
  key: "targetDate" | "confirmedDate" | "actualTa",
  header: string,
  onPatch: SupplierPoRowActions["onPatch"]
): Column => ({
  key,
  header,
  minWidth: "min-w-36",
  filterValue: (r) => shortDate(r[key]),
  cellClassName: red,
  render: (r) => <DateCell label={`${header} ${r.po}`} value={r[key]} onChange={(v) => onPatch(r, { [key]: v })} />,
});

export const GetSupplierPoColumns = ({ onOpen, onPatch, onDelete }: SupplierPoRowActions): Column[] => [
  {
    key: "po",
    header: "Supplier PO",
    minWidth: "min-w-32",
    filterValue: (r) => r.po,
    cellClassName: red,
    render: (r) => (
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onOpen(r)}
          title="Open this PO's Style SKUs"
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          {r.po} <ExternalLink className="size-3" />
        </button>
        {r.cancelled && (
          <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">Cancelled</span>
        )}
      </div>
    ),
  },
  text("customerNumber", "Customer Number", "min-w-32"),
  text("customerName", "Customer Name", "min-w-40"),
  text("orderNumber", "Order Number", "min-w-36"),
  date("targetDate", "Target Date", onPatch),
  date("confirmedDate", "Confirmed Date", onPatch),
  date("actualTa", "Actual TA", onPatch),
  {
    key: "orderQty",
    header: "Order Qty",
    minWidth: "min-w-28",
    align: "right",
    filterValue: (r) => String(orderQtyOf(r)),
    cellClassName: red,
    render: (r) => <span className="text-xs font-semibold">{orderQtyOf(r)}</span>,
  },
  {
    key: "orderExtension",
    header: "Order Extension",
    minWidth: "min-w-32",
    align: "right",
    filterValue: (r) => formatExtension(extensionOf(r)),
    cellClassName: red,
    render: (r) => {
      const ext = extensionOf(r);
      return (
        <span className={cn("text-xs font-semibold", ext > 0 ? "text-emerald-600" : ext < 0 ? "text-rose-600" : "")}>
          {formatExtension(ext)}
        </span>
      );
    },
  },
  {
    key: "actions",
    header: "Action",
    align: "right",
    commentable: false,
    cellClassName: red,
    render: (r) => (
      <RowActionsMenu
        label={`Actions for PO ${r.po}`}
        actions={[
          { key: "open", label: "Open", icon: ExternalLink, onSelect: () => onOpen(r) },
          { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete?.(r), hidden: !onDelete },
        ]}
      />
    ),
  },
];
