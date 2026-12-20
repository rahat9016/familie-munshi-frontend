import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { IGeneralInfo } from "@/src/types/careLabel";
import { formatDateTime } from "@/src/utils/formatDateTime";
import { Trash2 } from "lucide-react";

type Column = CommentGridColumn<IGeneralInfo>;

export interface GeneralInfoRowActions {
  onRename: (item: IGeneralInfo, name: string) => void;
  onDelete: (item: IGeneralInfo) => void;
}

const plain = (key: "infoType" | "purpose" | "code", header: string, minWidth: string): Column => ({
  key,
  header,
  minWidth,
  filterValue: (g) => g[key],
  render: (g) => <span className="text-xs text-secondary">{g[key]}</span>,
});

/** General Info grid: the text wraps in full. */
export const GetGeneralInfoColumns = ({ onRename, onDelete }: GeneralInfoRowActions): Column[] => [
  {
    key: "name",
    header: "General",
    minWidth: "min-w-72",
    noPadding: true,
    filterValue: (g) => g.name,
    render: (g) => (
      <InlineTextCell multiline value={g.name} maxLength={160} ariaLabel={`General info ${g.code}`} onCommit={(name) => name.trim() && onRename(g, name)} />
    ),
  },
  plain("infoType", "Info Type", "min-w-32"),
  { key: "type", header: "Type", minWidth: "min-w-28", filterValue: () => "General Info", render: () => <span className="text-xs text-secondary">General Info</span> },
  plain("purpose", "Purpose", "min-w-20"),
  plain("code", "Code", "min-w-16"),
  {
    key: "modified",
    header: "Modified",
    minWidth: "min-w-36",
    filterValue: (g) => formatDateTime(g.modifiedAt),
    render: (g) => <span className="text-xs text-secondary-gary">{formatDateTime(g.modifiedAt)}</span>,
  },
  {
    key: "actions",
    header: "Action",
    align: "right",
    commentable: false,
    render: (g) => (
      <RowActionsMenu
        label={`Actions for ${g.code}`}
        actions={[{ key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete(g) }]}
      />
    ),
  },
];
