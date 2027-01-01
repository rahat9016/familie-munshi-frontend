import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { IContractPdf } from "@/src/types/styleWorkspace";
import { BadgeCheck, FileText, Send, Trash2 } from "lucide-react";
import StatusPill from "../../../shared/StatusPill";
import { dateTime } from "../../../utils/workspaceUtils";
import { ContractPdfRowActions } from "../types";

type Column = CommentGridColumn<IContractPdf>;

/** Approved contracts: light green row. */
const rowTone = (r: IContractPdf) => r.status === "APPROVED" && "bg-emerald-50";

export const GetContractPdfColumns = ({ onView, onAction }: ContractPdfRowActions): Column[] => [
  {
    key: "file",
    header: "File",
    minWidth: "min-w-44",
    filterValue: (r) => r.pdf.name,
    cellClassName: rowTone,
    render: (r) => (
      <div className="text-xs">
        <button
          type="button"
          onClick={() => onView(r)}
          className="flex cursor-pointer items-start gap-1 text-left font-medium text-primary hover:underline [overflow-wrap:anywhere]"
        >
          <FileText className="mt-0.5 size-3.5 shrink-0" /> {r.pdf.name.replace(/\.pdf$/i, "")}
        </button>
        <p className="mt-0.5 text-[11px] text-secondary-gary">{dateTime(r.pdf.createdAt)}</p>
      </div>
    ),
  },
  {
    key: "status",
    header: "Status",
    minWidth: "min-w-24",
    filterValue: (r) => (r.status === "APPROVED" ? "Approved" : "Issued"),
    cellClassName: rowTone,
    render: (r) => <StatusPill value={r.status} />,
  },
  {
    key: "poType",
    header: "PO-Type",
    minWidth: "min-w-32",
    filterValue: (r) => r.poType,
    cellClassName: rowTone,
    render: (r) => <span className="text-xs text-secondary">{r.poType}</span>,
  },
  {
    key: "actions",
    header: "",
    minWidth: "min-w-12",
    commentable: false,
    cellClassName: rowTone,
    render: (r) => (
      <RowActionsMenu
        label={`Actions for ${r.pdf.name}`}
        actions={[
          { key: "issued", label: "Issued", icon: Send, onSelect: () => onAction(r, "ISSUED"), hidden: r.status === "ISSUED" },
          { key: "approved", label: "Approved", icon: BadgeCheck, onSelect: () => onAction(r, "APPROVED"), hidden: r.status === "APPROVED" },
          { key: "delete", label: "Delete", icon: Trash2, onSelect: () => onAction(r, "DELETE"), variant: "danger" },
        ]}
      />
    ),
  },
];
