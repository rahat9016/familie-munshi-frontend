import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { IMaterialSize } from "@/src/types/material";
import { Pencil, Trash2 } from "lucide-react";
import { formatDateTime } from "../utils/materialSizeFormData";

export interface MaterialSizeRowActions {
  onEdit?: (item: IMaterialSize) => void;
  onDelete?: (item: IMaterialSize) => void;
}

export const GetMaterialSizeColumns = ({
  onEdit,
  onDelete,
}: MaterialSizeRowActions = {}): ColumnDef<IMaterialSize>[] => [
  {
    header: "Size",
    accessorKey: "size",
    cell: (_v, row) => (
      <button
        type="button"
        onClick={() => onEdit?.(row)}
        disabled={!onEdit}
        className="text-sm font-semibold text-primary hover:underline disabled:no-underline"
      >
        {row.size}
      </button>
    ),
  },
  {
    header: "Sort Order",
    accessorKey: "sortOrder",
    align: "right",
    cell: (v) => <span className="text-sm text-secondary">{v as number}</span>,
  },
  {
    header: "Created",
    accessorKey: "createdAt",
    cell: (v) => (
      <span className="text-sm text-secondary">{formatDateTime(v as string)}</span>
    ),
  },
  {
    header: "Created By",
    accessorKey: "createdBy",
    cell: (v) => <span className="text-sm text-secondary">{(v as string) || "—"}</span>,
  },
  {
    header: "Actions",
    accessorKey: "id",
    align: "right",
    cell: (_v, row) => (
      <RowActionsMenu
        label={`Actions for size ${row.size}`}
        actions={[
          {
            key: "edit",
            label: "Edit",
            icon: Pencil,
            onSelect: () => onEdit?.(row),
            hidden: !onEdit,
          },
          {
            key: "delete",
            label: "Delete",
            icon: Trash2,
            variant: "danger",
            onSelect: () => onDelete?.(row),
            hidden: !onDelete,
          },
        ]}
      />
    ),
  },
];
