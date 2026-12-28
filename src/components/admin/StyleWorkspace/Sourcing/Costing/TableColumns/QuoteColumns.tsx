import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { cn } from "@/src/lib/utils";
import { ISupplierQuote, QUOTE_STATES, QuoteState } from "@/src/types/styleWorkspace";
import { Calculator, ChevronDown, Lock, Pencil, Trash2 } from "lucide-react";
import Thumb from "../../../../SizeChart/shared/Thumb";
import OptionCell from "../../../Properties/Cells/OptionCell";
import { shortDate } from "../../../utils/workspaceUtils";
import DateCell from "../../Orders/DateCell";
import { costTotals, QUOTE_STATE_LABEL, QUOTE_STATE_TONE, quoteState } from "../utils/costingUtils";

export interface QuoteRowActions {
  /** Default picture of the style. */
  image: string;
  /** Supplier Request names to pick from. */
  srOptions: string[];
  onScenario: (q: ISupplierQuote) => void;
  onPatch: (q: ISupplierQuote, patch: Partial<ISupplierQuote>) => void;
  onEdit?: (q: ISupplierQuote) => void;
  onDelete?: (q: ISupplierQuote) => void;
}

const t = (v: unknown) => <span className="text-xs text-secondary">{String(v ?? "")}</span>;

/** Draft (orange) / Approved (green) / Reject (red), picked in the cell. */
function StateCell({ value, label, onChange }: { value: QuoteState; label: string; onChange: (v: QuoteState) => void }) {
  return (
    <span className="relative inline-flex">
      <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide", QUOTE_STATE_TONE[value])}>
        {QUOTE_STATE_LABEL[value]}
        <ChevronDown className="size-3" />
      </span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as QuoteState)}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
      >
        {QUOTE_STATES.map((s) => (
          <option key={s} value={s}>
            {QUOTE_STATE_LABEL[s]}
          </option>
        ))}
      </select>
    </span>
  );
}

export const GetQuoteColumns = ({
  image,
  srOptions,
  onScenario,
  onPatch,
  onEdit,
  onDelete,
}: QuoteRowActions): CommentGridColumn<ISupplierQuote>[] => [
  {
    key: "name",
    header: "Supplier Quote",
    minWidth: "min-w-44",
    filterValue: (r) => r.name,
    render: (r) => <span className="text-xs text-primary">{r.name}</span>,
  },
  {
    key: "supplierRequest",
    header: "Supplier Request",
    minWidth: "min-w-44",
    noPadding: true,
    filterValue: (r) => r.supplierRequest,
    render: (r) => (
      <OptionCell
        label={`Supplier Request of ${r.name}`}
        value={r.supplierRequest}
        options={srOptions}
        clearable={false}
        emptyMessage="No supplier requests yet."
        onChange={(supplierRequest) => onPatch(r, { supplierRequest })}
      />
    ),
  },
  { key: "supplier", header: "Supplier", minWidth: "min-w-36", filterValue: (r) => r.supplier, render: (r) => t(r.supplier) },
  {
    key: "offeredPrice",
    header: "Offered Price",
    align: "right",
    render: (r) => (
      <span className={r.offeredPrice > 0 ? "rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-bold text-white" : "text-xs"}>
        {r.offeredPrice.toFixed(2)}
      </span>
    ),
  },
  { key: "purchasePrice", header: "Purchase Price", align: "right", render: (r) => t(costTotals(r).purchasePrice.toFixed(2)) },
  { key: "quoteStatus", header: "Quote Status", filterValue: (r) => r.quoteStatus, render: (r) => t(r.quoteStatus) },
  {
    key: "colors",
    header: "Colors",
    filterValue: (r) => r.colors.split(",").map((c) => c.trim()).filter(Boolean),
    render: (r) => t(r.colors),
  },
  { key: "mainClass", header: "Main Class", filterValue: (r) => r.mainClass, render: (r) => t(r.mainClass) },
  { key: "image", header: "Image", align: "center", render: () => <Thumb src={image} alt="Style" className="mx-auto size-10" /> },
  {
    key: "state",
    header: "State",
    align: "center",
    minWidth: "min-w-32",
    filterValue: (r) => QUOTE_STATE_LABEL[quoteState(r)],
    render: (r) => <StateCell value={quoteState(r)} label={`State of ${r.name}`} onChange={(state) => onPatch(r, { state })} />,
  },
  {
    key: "scenario",
    header: "Cost Scenario",
    minWidth: "min-w-32",
    render: (r) => (
      <button
        type="button"
        onClick={() => onScenario(r)}
        title={quoteState(r) === "APPROVED" ? "Approved — opens read-only" : "Open the cost scenario"}
        className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-primary hover:underline"
      >
        Cost Scenario
        {quoteState(r) === "APPROVED" && <Lock className="size-3" aria-label="read-only" />}
      </button>
    ),
  },
  { key: "minQtyPerColor", header: "Minimum Qty per Color", align: "right", render: (r) => t(r.minQtyPerColor.toLocaleString()) },
  { key: "minQtyPerOrder", header: "Minimum Qty per Order", align: "right", render: (r) => t(r.minQtyPerOrder.toLocaleString()) },
  { key: "transportMode", header: "Transport Mode", filterValue: (r) => r.transportMode, render: (r) => t(r.transportMode) },
  { key: "plannedHandoverDate", header: "Planned Handover Date", render: (r) => t(shortDate(r.plannedHandoverDate)) },
  {
    key: "calcBlockDateGreige",
    header: "Calc. Block Date Greige",
    render: (r) => (
      <DateCell
        label={`Calc. Block Date Greige of ${r.name}`}
        value={r.calcBlockDateGreige}
        onChange={(calcBlockDateGreige) => onPatch(r, { calcBlockDateGreige })}
      />
    ),
  },
  {
    key: "calcBlockDateColor",
    header: "Calc. Block Date Color",
    render: (r) => (
      <DateCell
        label={`Calc. Block Date Color of ${r.name}`}
        value={r.calcBlockDateColor}
        onChange={(calcBlockDateColor) => onPatch(r, { calcBlockDateColor })}
      />
    ),
  },
  {
    key: "actions",
    header: "Action",
    align: "right",
    commentable: false,
    render: (r) => (
      <RowActionsMenu
        label={`Actions for ${r.name}`}
        actions={[
          { key: "scenario", label: "Cost Scenario", icon: Calculator, onSelect: () => onScenario(r) },
          { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(r), hidden: !onEdit },
          { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete?.(r), hidden: !onDelete },
        ]}
      />
    ),
  },
];
