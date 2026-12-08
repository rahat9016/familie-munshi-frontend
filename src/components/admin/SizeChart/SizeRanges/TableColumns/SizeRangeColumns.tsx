import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { Dimensional, ISizeRange } from "@/src/types/sizeChart";
import {
  Check,
  Copy,
  ExternalLink,
  Minus,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import PreviewThumb from "@/src/components/shared/ImagePreviewModal/PreviewThumb";
import {
  dimensionalLabel,
  rangeSizes,
  sizeRangeRoute,
} from "../../utils/sizeChartUtils";

export interface SizeRangeRowActions {
  onPickSizes?: (item: ISizeRange) => void;
  onOpen?: (item: ISizeRange) => void;
  onEdit?: (item: ISizeRange) => void;
  onDuplicate?: (item: ISizeRange) => void;
  onDelete?: (item: ISizeRange) => void;
}

export const GetSizeRangeColumns = ({
  onPickSizes,
  onOpen,
  onEdit,
  onDuplicate,
  onDelete,
}: SizeRangeRowActions = {}): ColumnDef<ISizeRange>[] => [
  {
    header: "Size Range",
    accessorKey: "name",
    cell: (value, row) => (
      <Link
        href={sizeRangeRoute(row.id)}
        className="text-sm font-semibold text-primary hover:underline"
      >
        {value as string}
      </Link>
    ),
  },
  {
    header: "Image",
    accessorKey: "image",
    align: "center",
    cell: (value, row) => (
      <PreviewThumb
        src={value as string | undefined}
        alt={row.name}
        title={`Size Range · ${row.name}`}
        className="size-16"
      />
    ),
  },
  {
    header: "Default Size",
    accessorKey: "defaultSize",
    align: "center",
    cell: (value) =>
      value ? (
        <span className="rounded-md bg-secondary/5 px-2 py-0.5 text-sm font-semibold text-secondary">
          {value as string}
        </span>
      ) : (
        "—"
      ),
  },
  {
    header: "Grading",
    accessorKey: "grading",
    align: "center",
    cell: (value) =>
      value ? (
        <Check className="mx-auto size-4 text-primary" aria-label="Yes" />
      ) : (
        <Minus className="mx-auto size-4 text-secondary-gary" aria-label="No" />
      ),
  },
  {
    header: "Sizes",
    accessorKey: "selection",
    wrap: true,
    cell: (_v, row) => {
      const list = rangeSizes(row);
      return (
        <button
          type="button"
          onClick={() => onPickSizes?.(row)}
          title="Edit sizes"
          className="group flex min-w-56 max-w-xl items-start gap-1.5 rounded-md px-1.5 py-1 text-left text-sm text-secondary hover:bg-primary/5"
        >
          {list.length ? (
            <span className="flex flex-wrap gap-1">
              {list.map((size) => (
                <span
                  key={size}
                  className="rounded border border-light-dark bg-white px-1.5 py-0.5 text-xs font-medium text-secondary"
                >
                  {size}
                </span>
              ))}
            </span>
          ) : (
            <span className="flex items-center gap-1 text-primary">
              <Plus className="size-3.5" /> Select sizes
            </span>
          )}
          {list.length > 0 && (
            <Pencil className="mt-1 size-3 shrink-0 text-secondary-gary opacity-0 group-hover:opacity-100" />
          )}
        </button>
      );
    },
  },
  {
    header: "Dimensional",
    accessorKey: "dimensional",
    cell: (value) => (
      <span className="text-sm text-secondary">
        {dimensionalLabel(value as Dimensional | null)}
      </span>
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
            key: "open",
            label: "Open",
            icon: ExternalLink,
            onSelect: () => onOpen?.(row),
            hidden: !onOpen,
          },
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
