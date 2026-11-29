import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { Checkbox } from "@/src/components/ui/checkbox";
import { ColumnDef } from "@/src/components/ui/data-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import {
  DIMENSIONAL_OPTIONS,
  Dimensional,
  ISizeRange,
} from "@/src/types/sizeChart";
import { Copy, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import Thumb from "../../shared/Thumb";
import { rangeSizesLabel, sizeRangeRoute } from "../../utils/sizeChartUtils";

export interface SizeRangeRowActions {
  onToggle?: (
    item: ISizeRange,
    field: "grading" | "aiPlug",
    value: boolean
  ) => void;
  onDimensionalChange?: (item: ISizeRange, value: Dimensional) => void;
  onPickSizes?: (item: ISizeRange) => void;
  onOpen?: (item: ISizeRange) => void;
  onEdit?: (item: ISizeRange) => void;
  onDuplicate?: (item: ISizeRange) => void;
  onDelete?: (item: ISizeRange) => void;
}

export const GetSizeRangeColumns = ({
  onToggle,
  onDimensionalChange,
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
      <Thumb
        src={value as string | undefined}
        alt={row.name}
        className="size-12"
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
    cell: (value, row) => (
      <Checkbox
        checked={!!value}
        aria-label={`Auto grading for ${row.name}`}
        onCheckedChange={(v) => onToggle?.(row, "grading", v === true)}
      />
    ),
  },
  {
    header: "Sizes",
    accessorKey: "selection",
    wrap: true,
    cell: (_v, row) => {
      const label = rangeSizesLabel(row);
      return (
        <button
          type="button"
          onClick={() => onPickSizes?.(row)}
          className="group flex min-w-40 max-w-72 items-start gap-1.5 rounded-md px-1.5 py-1 text-left text-sm text-secondary hover:bg-primary/5"
        >
          {label ? (
            <span className="line-clamp-2">{label}</span>
          ) : (
            <span className="flex items-center gap-1 text-primary">
              <Plus className="size-3.5" /> Select sizes
            </span>
          )}
          {label && (
            <Pencil className="mt-0.5 size-3 shrink-0 text-secondary-gary opacity-0 group-hover:opacity-100" />
          )}
        </button>
      );
    },
  },
  {
    header: "Dimensional",
    accessorKey: "dimensional",
    noPadding: true,
    cell: (value, row) => (
      <div className="px-3">
        <Select
          value={value ? String(value) : undefined}
          onValueChange={(v) =>
            onDimensionalChange?.(row, Number(v) as Dimensional)
          }
        >
          <SelectTrigger
            aria-label={`Dimensional for ${row.name}`}
            className="h-9 w-40 border-transparent bg-transparent shadow-none hover:border-light-dark"
          >
            <SelectValue placeholder="—" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            {DIMENSIONAL_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={String(o.value)}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    ),
  },
  {
    header: "AI-Plug",
    accessorKey: "aiPlug",
    align: "center",
    cell: (value, row) => (
      <Checkbox
        checked={!!value}
        aria-label={`AI body-shape match for ${row.name}`}
        onCheckedChange={(v) => onToggle?.(row, "aiPlug", v === true)}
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
