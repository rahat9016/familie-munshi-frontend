import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ISupplierRequest, PromoteStatus, SR_STATUSES, SR_TYPES, SrStatus, SrType } from "@/src/types/styleWorkspace";
import { FileText, Pencil, Trash2 } from "lucide-react";
import SelectCell from "../../../shared/SelectCell";
import StatusPill from "../../../shared/StatusPill";
import { srStateOf } from "../utils/supplierRequestFormData";

type Column = CommentGridColumn<ISupplierRequest>;

export interface SupplierRequestRowActions {
  promoteStatus: PromoteStatus;
  onOpen: (sr: ISupplierRequest) => void;
  onOpenPdf: (sr: ISupplierRequest) => void;
  onPatch: (sr: ISupplierRequest, patch: Partial<ISupplierRequest>) => void;
  onEdit?: (sr: ISupplierRequest) => void;
  onDelete?: (sr: ISupplierRequest) => void;
}

const text = (key: "supplier" | "template" | "dataPackageTemplate", header: string, minWidth: string, accent = false): Column => ({
  key,
  header,
  minWidth,
  filterValue: (r) => r[key],
  render: (r) => <span className={accent ? "text-xs text-primary" : "text-xs text-secondary"}>{r[key]}</span>,
});

/** Style → Sourcing → Supplier Request grid (review 28.12.2026). */
export const GetSupplierRequestColumns = ({
  promoteStatus,
  onOpen,
  onOpenPdf,
  onPatch,
  onEdit,
  onDelete,
}: SupplierRequestRowActions): Column[] => [
  {
    key: "name",
    header: "Supplier Request",
    minWidth: "min-w-48",
    filterValue: (r) => r.name,
    render: (r) => (
      <button type="button" onClick={() => onOpen(r)} className="text-left text-xs text-primary hover:underline">
        {r.name}
      </button>
    ),
  },
  {
    key: "requestType",
    header: "Supplier Request Type",
    minWidth: "min-w-36",
    filterValue: (r) => r.srType,
    render: (r) => <span className="text-xs text-secondary">{r.srType}</span>,
  },
  {
    key: "srType",
    header: "SR Type",
    minWidth: "min-w-32",
    filterValue: (r) => r.srType,
    render: (r) => (
      <SelectCell
        clearable={false}
        label={`SR type of ${r.name}`}
        value={r.srType}
        options={SR_TYPES}
        onChange={(v) => onPatch(r, { srType: v as SrType })}
      />
    ),
  },
  {
    key: "srStatus",
    header: "SR Status",
    minWidth: "min-w-36",
    filterValue: (r) => r.srStatus,
    render: (r) => (
      <SelectCell
        pill
        clearable={false}
        label={`SR status of ${r.name}`}
        value={r.srStatus}
        options={SR_STATUSES}
        onChange={(v) => onPatch(r, { srStatus: v as SrStatus })}
      />
    ),
  },
  {
    key: "state",
    header: "State",
    minWidth: "min-w-28",
    filterValue: (r) => srStateOf(r, promoteStatus),
    render: (r) => <StatusPill value={srStateOf(r, promoteStatus)} />,
  },
  text("supplier", "Suppliers", "min-w-36"),
  text("template", "Supplier Request Template", "min-w-48", true),
  text("dataPackageTemplate", "Data Package Template", "min-w-44"),
  {
    key: "pdf",
    header: "PDF",
    align: "center",
    minWidth: "min-w-16",
    filterValue: (r) => (r.pdf ? "PDF" : ""),
    render: (r) =>
      r.pdf && (
        <button type="button" title={`Open ${r.pdf.name}`} aria-label={`Open PDF of ${r.name}`} onClick={() => onOpenPdf(r)} className="text-rose-600 hover:text-rose-700">
          <FileText className="size-4" />
        </button>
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
          { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(r), hidden: !onEdit },
          { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete?.(r), hidden: !onDelete },
        ]}
      />
    ),
  },
];
