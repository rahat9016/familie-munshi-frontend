import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { Checkbox } from "@/src/components/ui/checkbox";
import { ISpecSheet } from "@/src/types/styleWorkspace";
import { CheckCircle2, Copy, Pencil, X } from "lucide-react";
import StatusPill from "../../../shared/StatusPill";
import { dateTime } from "../../../utils/workspaceUtils";

type Column = CommentGridColumn<ISpecSheet>;

export interface SpecSheetRowActions {
  onOpen: (sheet: ISpecSheet) => void;
  onInspection: (sheet: ISpecSheet, value: boolean) => void;
  onApprove: (sheet: ISpecSheet) => void;
  onCopy: (sheet: ISpecSheet) => void;
  onDelete: (sheet: ISpecSheet) => void;
}

const text = (key: string, header: string, minWidth: string, value: (s: ISpecSheet) => string): Column => ({
  key,
  header,
  minWidth,
  filterValue: value,
  render: (s) => <span className="text-xs text-secondary">{value(s)}</span>,
});

export const GetSpecSheetColumns = ({
  onOpen,
  onInspection,
  onApprove,
  onCopy,
  onDelete,
}: SpecSheetRowActions): Column[] => [
  {
    key: "name",
    header: "Spec Data Sheet",
    minWidth: "min-w-44",
    filterValue: (s) => s.name,
    render: (s) => (
      <button type="button" onClick={() => onOpen(s)} className="text-left text-xs font-semibold text-primary hover:underline">
        {s.name}
      </button>
    ),
  },
  text("specType", "Spec Type", "min-w-32", (s) => s.specType),
  text("description", "Description", "min-w-44", (s) => s.description),
  {
    key: "state",
    header: "State",
    minWidth: "min-w-28",
    filterValue: (s) => s.state,
    render: (s) => <StatusPill value={s.state} />,
  },
  {
    key: "inspectionRelevant",
    header: "Inspection Relevant",
    align: "center",
    minWidth: "min-w-28",
    filterValue: (s) => (s.inspectionRelevant ? "Yes" : "No"),
    render: (s) => (
      <Checkbox
        checked={s.inspectionRelevant}
        aria-label={`Inspection relevant for ${s.name}`}
        onCheckedChange={(v) => onInspection(s, v === true)}
        className="mx-auto"
      />
    ),
  },
  text("modifiedAt", "Modified", "min-w-36", (s) => dateTime(s.modifiedAt)),
  text("modifiedBy", "Modified By", "min-w-32", (s) => s.modifiedBy),
  {
    key: "actions",
    header: "Actions",
    align: "right",
    minWidth: "min-w-32",
    commentable: false,
    render: (s) => (
      <div className="flex justify-end gap-1">
        <button type="button" title="Approve" aria-label={`Approve ${s.name}`} onClick={() => onApprove(s)} className="text-secondary-gary hover:text-emerald-600">
          <CheckCircle2 className="size-4" />
        </button>
        <button type="button" title="Open" aria-label={`Open ${s.name}`} onClick={() => onOpen(s)} className="text-secondary-gary hover:text-primary">
          <Pencil className="size-4" />
        </button>
        <button type="button" title="Copy" aria-label={`Copy ${s.name}`} onClick={() => onCopy(s)} className="text-secondary-gary hover:text-primary">
          <Copy className="size-4" />
        </button>
        <button type="button" title="Delete" aria-label={`Delete ${s.name}`} onClick={() => onDelete(s)} className="text-rose-500">
          <X className="size-4" />
        </button>
      </div>
    ),
  },
];
