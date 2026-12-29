import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { IDataSheetRef } from "@/src/types/styleWorkspace";
import { X } from "lucide-react";
import StatusPill from "../../../../shared/StatusPill";
import { dateTime } from "../../../../utils/workspaceUtils";
import { WithComments } from "../../types";

type Column = CommentGridColumn<WithComments<IDataSheetRef>>;

export interface DataSheetRowActions {
  articleId: string;
  onRemove: (sheet: IDataSheetRef) => void;
}

const plain = (key: "name" | "type" | "description" | "phase" | "modifiedBy", header: string, minWidth: string, accent = false): Column => ({
  key,
  header,
  minWidth,
  filterValue: (r) => r[key],
  render: (r) => <span className={accent ? "text-xs text-primary" : "text-xs text-secondary"}>{r[key]}</span>,
});

/** Data Package → Data Sheets: what goes into the tech pack PDF, in print order. */
export const GetDataSheetColumns = ({ articleId, onRemove }: DataSheetRowActions): Column[] => [
  plain("name", "Data Sheet", "min-w-44", true),
  plain("type", "Type", "min-w-32"),
  plain("description", "Description", "min-w-44"),
  plain("phase", "Phase", "min-w-24"),
  {
    key: "state",
    header: "State",
    minWidth: "min-w-24",
    filterValue: (r) => r.state,
    render: (r) => <StatusPill value={r.state} />,
  },
  {
    key: "modifiedAt",
    header: "State Modified Date",
    minWidth: "min-w-36",
    filterValue: (r) => dateTime(r.modifiedAt),
    render: (r) => <span className="text-xs text-secondary">{dateTime(r.modifiedAt)}</span>,
  },
  plain("modifiedBy", "State Modified By", "min-w-40"),
  {
    key: "product",
    header: "Product",
    minWidth: "min-w-20",
    filterValue: () => articleId,
    render: () => <span className="text-xs text-secondary">{articleId}</span>,
  },
  {
    key: "actions",
    header: "",
    align: "right",
    commentable: false,
    render: (r) => (
      <button type="button" aria-label={`Remove ${r.name}`} title="Remove from the data package" onClick={() => onRemove(r)} className="text-rose-500 hover:text-rose-700">
        <X className="size-4" />
      </button>
    ),
  },
];
