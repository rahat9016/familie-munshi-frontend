import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { ISupplierQuote } from "@/src/types/styleWorkspace";
import { Calculator, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import Thumb from "../../../../SizeChart/shared/Thumb";
import { ARTICLE_IMAGES } from "../../../data/mockWorkspaceData";
import StatusPill from "../../../shared/StatusPill";
import { shortDate } from "../../../utils/workspaceUtils";
import { costTotals } from "../utils/costingUtils";

export interface QuoteRowActions {
  onScenario: (q: ISupplierQuote) => void;
  onEdit?: (q: ISupplierQuote) => void;
  onApprove?: (q: ISupplierQuote) => void;
  onDelete?: (q: ISupplierQuote) => void;
}

const t = (v: unknown) => <span className="text-xs text-secondary">{String(v ?? "")}</span>;
const money = (v: number) => <span className="text-xs text-secondary">{v.toFixed(2)}</span>;

export const GetQuoteColumns = ({ onScenario, onEdit, onApprove, onDelete }: QuoteRowActions): ColumnDef<ISupplierQuote>[] => [
  { header: "Supplier Quote", accessorKey: "name", wrap: true, cell: (v) => <span className="block min-w-36 text-xs text-primary">{v as string}</span> },
  { header: "Supplier Request", accessorKey: "supplierRequest", wrap: true, cell: (v) => <span className="text-xs text-primary">{v as string}</span> },
  { header: "Supplier", accessorKey: "supplier", wrap: true, cell: t },
  {
    header: "Offered Price",
    accessorKey: "offeredPrice",
    align: "right",
    cell: (v) => (
      <span className={(v as number) > 0 ? "rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-bold text-white" : "text-xs"}>
        {(v as number).toFixed(2)}
      </span>
    ),
  },
  { header: "Purchase Price", accessorKey: "useOfferedPrice", align: "right", cell: (_v, r) => money(costTotals(r).purchasePrice) },
  { header: "Quote Status", accessorKey: "quoteStatus", cell: t },
  { header: "Colors", accessorKey: "colors", cell: t },
  { header: "Main Class", accessorKey: "mainClass", cell: t },
  { header: "Image", accessorKey: "branch", align: "center", cell: () => <Thumb src={ARTICLE_IMAGES[0].src} alt="Style" className="size-10" /> },
  { header: "BOM", accessorKey: "materials", cell: (v) => <span className="text-xs text-primary">{(v as unknown[]).length ? "BOM" : ""}</span> },
  { header: "State", accessorKey: "state", cell: (v) => <StatusPill value={v as string} /> },
  {
    header: "Cost Scenario",
    accessorKey: "operations",
    cell: (_v, r) => (
      <button type="button" onClick={() => onScenario(r)} className="text-xs font-medium text-primary hover:underline">
        Cost Scenario
      </button>
    ),
  },
  { header: "Supplier ID", accessorKey: "supplierId", cell: t },
  { header: "Minimum Qty per Color", accessorKey: "minQtyPerColor", align: "right", cell: (v) => t((v as number).toLocaleString()) },
  { header: "Minimum Qty per Order", accessorKey: "minQtyPerOrder", align: "right", cell: (v) => t((v as number).toLocaleString()) },
  { header: "Transport Mode", accessorKey: "transportMode", cell: t },
  { header: "Planned Handover Date", accessorKey: "plannedHandoverDate", cell: (v) => t(shortDate(v as string)) },
  { header: "Calc. Block Date Greige", accessorKey: "calcBlockDateGreige", cell: (v) => t(shortDate(v as string)) },
  { header: "Calc. Block Date Color", accessorKey: "calcBlockDateColor", cell: (v) => t(shortDate(v as string)) },
  {
    header: "Action",
    accessorKey: "id",
    align: "right",
    cell: (_v, r) => (
      <RowActionsMenu
        label={`Actions for ${r.name}`}
        actions={[
          { key: "scenario", label: "Cost Scenario", icon: Calculator, onSelect: () => onScenario(r) },
          { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(r), hidden: !onEdit },
          { key: "approve", label: "Approve", icon: CheckCircle2, onSelect: () => onApprove?.(r), hidden: !onApprove || r.state === "APPROVED" },
          { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete?.(r), hidden: !onDelete },
        ]}
      />
    ),
  },
];
