import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import {
  ISize,
  SIZE_TYPE_KEYS,
  SIZE_TYPE_LABELS,
  SizeTypeKey,
} from "@/src/types/sizeChart";
import { Pencil, Trash2 } from "lucide-react";
import { DIMENSION_BADGE } from "../utils/sizeFormData";

export interface SizeRowActions {
  onEdit?: (item: ISize) => void;
  onDelete?: (item: ISize) => void;
}

/** Size-type columns are virtual (not keys of ISize) — accessor is a dummy. */
const sizeTypeColumn = (key: SizeTypeKey): ColumnDef<ISize> => ({
  header: SIZE_TYPE_LABELS[key],
  headerGroup: "Size Type",
  accessorKey: "sizeTypes",
  align: "center",
  cell: (_v, row) => (
    <span className="text-sm text-secondary">{row.sizeTypes[key] || ""}</span>
  ),
});

export const GetSizeColumns = ({
  onEdit,
  onDelete,
}: SizeRowActions = {}): ColumnDef<ISize>[] => [
  {
    header: "Size",
    accessorKey: "name",
    cell: (value) => (
      <span className="text-sm font-semibold text-secondary">
        {value as string}
      </span>
    ),
  },
  ...SIZE_TYPE_KEYS.map(sizeTypeColumn),
  {
    header: "Dimension Type",
    accessorKey: "dimensionType",
    align: "center",
    cell: (value) => (
      <span
        className={`inline-flex h-8 min-w-24 items-center justify-center rounded-full px-4 text-sm font-medium ${
          DIMENSION_BADGE[value as ISize["dimensionType"]]
        }`}
      >
        {value as string}
      </span>
    ),
  },
  {
    header: "Action",
    accessorKey: "id",
    align: "right",
    cell: (_v, row) => (
      <RowActionsMenu
        label={`Actions for size ${row.name}`}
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
