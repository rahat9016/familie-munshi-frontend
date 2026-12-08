import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { Checkbox } from "@/src/components/ui/checkbox";
import { ColumnDef } from "@/src/components/ui/data-table";
import { IPom } from "@/src/types/sizeChart";
import { Pencil, Trash2 } from "lucide-react";
import PreviewThumb from "@/src/components/shared/ImagePreviewModal/PreviewThumb";

export interface PomRowActions {
  onActiveChange?: (item: IPom, active: boolean) => void;
  onEdit?: (item: IPom) => void;
  onDelete?: (item: IPom) => void;
}

export const GetPomColumns = ({
  onActiveChange,
  onEdit,
  onDelete,
}: PomRowActions = {}): ColumnDef<IPom>[] => [
  {
    header: "POM",
    accessorKey: "code",
    cell: (value, row) => (
      <button
        type="button"
        onClick={() => onEdit?.(row)}
        className="font-mono text-sm font-semibold text-primary hover:underline"
      >
        {(value as string) || "(Unnamed)"}
      </button>
    ),
  },
  {
    header: "Image",
    accessorKey: "image",
    align: "center",
    cell: (value, row) => (
      <PreviewThumb
        src={value as string | undefined}
        alt={`POM ${row.code}`}
        title={`POM ${row.code}${row.description ? ` · ${row.description}` : ""}`}
        className="size-16"
      />
    ),
  },
  {
    header: "Description",
    accessorKey: "description",
    wrap: true,
    cell: (value) => (
      <span className="text-sm text-secondary">{value as string}</span>
    ),
  },
  {
    header: "Active",
    accessorKey: "active",
    align: "center",
    cell: (value, row) => (
      <Checkbox
        checked={!!value}
        aria-label={`POM ${row.code} active`}
        onCheckedChange={(v) => onActiveChange?.(row, v === true)}
      />
    ),
  },
  {
    header: "Action",
    accessorKey: "id",
    align: "right",
    cell: (_v, row) => (
      <RowActionsMenu
        label={`Actions for POM ${row.code}`}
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
