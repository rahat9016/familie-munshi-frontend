import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { IBranchBox } from "@/src/types/branchBox";
import { Eye, PackageMinus, PackagePlus, Pencil, Trash2, Undo2 } from "lucide-react";
import { boxPieces } from "../hooks/useBoxStore";
import { shortDateTime } from "../utils/boxFormData";

export interface BoxRowActions {
  onView?: (box: IBranchBox) => void;
  onPutIn?: (box: IBranchBox) => void;
  onReturn?: (box: IBranchBox) => void;
  onTakeOut?: (box: IBranchBox) => void;
  onEdit?: (box: IBranchBox) => void;
  onDelete?: (box: IBranchBox) => void;
}

export const GetBoxColumns = ({ onView, onPutIn, onReturn, onTakeOut, onEdit, onDelete }: BoxRowActions = {}): ColumnDef<IBranchBox>[] => [
  {
    header: "Box",
    accessorKey: "code",
    cell: (value) => <span className="text-sm font-semibold text-primary">{value as string}</span>,
  },
  {
    header: "Name",
    accessorKey: "name",
    cell: (value) => <span className="text-sm">{(value as string) || "—"}</span>,
  },
  {
    header: "SKUs",
    accessorKey: "items",
    cell: (_value, row) => <span className="text-sm">{row.items.length}</span>,
  },
  {
    header: "Pieces",
    // Counted from the items; the key only has to exist on the row.
    accessorKey: "id",
    cell: (_value, row) => <span className="text-sm font-semibold">{boxPieces(row)}</span>,
  },
  {
    header: "Created",
    accessorKey: "createdAt",
    cell: (_value, row) => (
      <span className="text-xs text-secondary-gary">
        {shortDateTime(row.createdAt)} · {row.createdBy}
      </span>
    ),
  },
  {
    header: "Action",
    accessorKey: "actions",
    align: "right",
    cell: (_value, row) => {
      const empty = boxPieces(row) === 0;
      return (
        <RowActionsMenu
          label={`Actions for ${row.code}`}
          actions={[
            { key: "view", label: "View", icon: Eye, onSelect: () => onView?.(row), hidden: !onView },
            { key: "in", label: "Put in", icon: PackagePlus, onSelect: () => onPutIn?.(row), hidden: !onPutIn },
            { key: "return", label: "Customer return", icon: Undo2, onSelect: () => onReturn?.(row), hidden: !onReturn },
            { key: "out", label: "Take out", icon: PackageMinus, onSelect: () => onTakeOut?.(row), hidden: !onTakeOut || empty },
            { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(row), hidden: !onEdit },
            { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete?.(row), hidden: !onDelete || !empty },
          ]}
        />
      );
    },
  },
];
