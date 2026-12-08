import { ColumnFilterSelect } from "@/src/components/admin/shared/ColumnFilterSelect";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { Checkbox } from "@/src/components/ui/checkbox";
import { ColumnDef } from "@/src/components/ui/data-table";
import {
  ISize,
  SIZE_TYPE_KEYS,
  SIZE_TYPE_LABELS,
  SizeTypeKey,
} from "@/src/types/sizeChart";
import { Pencil, Trash2 } from "lucide-react";
import { SizeFilterField, SizeFilters } from "../types";
import { DIMENSION_BADGE } from "../utils/sizeFormData";

export interface SizeRowActions {
  onEdit?: (item: ISize) => void;
  onDelete?: (item: ISize) => void;
  /** Price Tag tick — omitted = read-only checkbox. */
  onTogglePriceTag?: (item: ISize, checked: boolean) => void;
  filters?: SizeFilters;
  filterOptions?: Partial<Record<SizeFilterField, string[]>>;
  onFilterChange?: (field: SizeFilterField, value: string[]) => void;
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
  onTogglePriceTag,
  filters = {},
  filterOptions = {},
  onFilterChange,
}: SizeRowActions = {}): ColumnDef<ISize>[] => {
  const filter = (field: SizeFilterField) => (
    <ColumnFilterSelect
      value={filters[field] ?? []}
      options={filterOptions[field] ?? []}
      onChange={(value) => onFilterChange?.(field, value)}
    />
  );

  return [
    {
      header: "Size",
      accessorKey: "name",
      filterLabel: filter("name"),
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
      filterLabel: filter("dimensionType"),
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
      header: "Price Tag",
      accessorKey: "priceTag",
      align: "center",
      filterLabel: filter("priceTag"),
      cell: (_v, row) => (
        <Checkbox
          checked={row.priceTag}
          disabled={!onTogglePriceTag}
          onCheckedChange={(checked) => onTogglePriceTag?.(row, checked === true)}
          aria-label={`Show size ${row.name} on price tags`}
          title="Tick to send this size to the website price tag"
          className="mx-auto size-5 cursor-pointer"
        />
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
};
