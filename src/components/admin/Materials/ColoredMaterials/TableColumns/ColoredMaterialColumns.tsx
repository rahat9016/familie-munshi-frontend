import PreviewThumb from "@/src/components/shared/ImagePreviewModal/PreviewThumb";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { Checkbox } from "@/src/components/ui/checkbox";
import { ColumnDef } from "@/src/components/ui/data-table";
import { IColoredMaterial } from "@/src/types/material";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { formatDateTime, STATUS_BADGE } from "../utils/coloredMaterialFormData";

export interface ColoredMaterialRowActions {
  onEdit?: (item: IColoredMaterial) => void;
  onDuplicate?: (item: IColoredMaterial) => void;
  onDelete?: (item: IColoredMaterial) => void;
  /** Active tick — omitted = read-only checkbox. */
  onToggleActive?: (item: IColoredMaterial, active: boolean) => void;
}

const text = (value: unknown) => (
  <span
    className="block max-w-56 truncate text-sm text-secondary"
    title={(value as string) || undefined}
  >
    {(value as string) || "—"}
  </span>
);

export const GetColoredMaterialColumns = ({
  onEdit,
  onDuplicate,
  onDelete,
  onToggleActive,
}: ColoredMaterialRowActions = {}): ColumnDef<IColoredMaterial>[] => [
  {
    header: "Colored Material",
    accessorKey: "name",
    cell: (_v, row) => (
      <button
        type="button"
        onClick={() => onEdit?.(row)}
        disabled={!onEdit}
        className="text-sm font-medium text-primary hover:underline disabled:no-underline"
      >
        {row.name}
      </button>
    ),
  },
  {
    header: "Image",
    accessorKey: "image",
    align: "center",
    cell: (_v, row) => (
      <PreviewThumb
        src={row.image}
        alt={row.name}
        title={`Colored Material · ${row.name}`}
        className="size-10"
      />
    ),
  },
  { header: "Print Design", accessorKey: "printDesign", cell: text },
  { header: "Color Specification", accessorKey: "colorSpecification", cell: text },
  { header: "Description", accessorKey: "description", cell: text },
  { header: "Pantone", accessorKey: "pantone", cell: text },
  { header: "Color Standard", accessorKey: "colorStandard", cell: text },
  {
    header: "Status",
    accessorKey: "status",
    cell: (_v, row) => (
      <span
        className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold ${STATUS_BADGE[row.status]}`}
      >
        {row.status}
      </span>
    ),
  },
  {
    header: "Created",
    accessorKey: "createdAt",
    cell: (v) => text(formatDateTime(v as string)),
  },
  { header: "Created By", accessorKey: "createdBy", cell: text },
  {
    header: "Modified",
    accessorKey: "modifiedAt",
    cell: (v) => text(formatDateTime(v as string)),
  },
  { header: "Modified By", accessorKey: "modifiedBy", cell: text },
  {
    header: "Active",
    accessorKey: "active",
    align: "center",
    cell: (_v, row) => (
      <Checkbox
        checked={row.active}
        disabled={!onToggleActive}
        onCheckedChange={(checked) => onToggleActive?.(row, checked === true)}
        aria-label={`${row.name} active`}
        className="mx-auto"
      />
    ),
  },
  {
    header: "Actions",
    accessorKey: "id",
    align: "right",
    cell: (_v, row) => (
      <RowActionsMenu
        label={`Actions for ${row.name}`}
        actions={[
          {
            key: "edit",
            label: "Edit",
            icon: Pencil,
            onSelect: () => onEdit?.(row),
            hidden: !onEdit,
          },
          {
            key: "duplicate",
            label: "Duplicate",
            icon: Copy,
            onSelect: () => onDuplicate?.(row),
            hidden: !onDuplicate,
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
