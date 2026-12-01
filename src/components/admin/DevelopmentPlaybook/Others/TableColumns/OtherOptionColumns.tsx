import { ColumnFilterSelect } from "@/src/components/admin/shared/ColumnFilterSelect";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { IOtherOption } from "@/src/types/playbook";
import { Pencil, Trash2 } from "lucide-react";
import { OtherOptionFilterField, OtherOptionFilters } from "../types";

export interface OtherOptionRowActions {
  onEdit?: (item: IOtherOption) => void;
  onDelete?: (item: IOtherOption) => void;
  filters?: OtherOptionFilters;
  filterOptions?: Partial<Record<OtherOptionFilterField, string[]>>;
  onFilterChange?: (field: OtherOptionFilterField, value: string[]) => void;
}

export const GetOtherOptionColumns = ({
  onEdit,
  onDelete,
  filters = {},
  filterOptions = {},
  onFilterChange,
}: OtherOptionRowActions = {}): ColumnDef<IOtherOption>[] => {
  const filter = (field: OtherOptionFilterField) => (
    <ColumnFilterSelect
      value={filters[field] ?? []}
      options={filterOptions[field] ?? []}
      onChange={(value) => onFilterChange?.(field, value)}
    />
  );

  return [
    {
      header: "Others",
      accessorKey: "name",
      filterLabel: filter("name"),
      cell: (value) => (
        <span className="text-sm font-semibold text-secondary">{value as string}</span>
      ),
    },
    {
      header: "Others Type",
      accessorKey: "type",
      filterLabel: filter("type"),
      cell: (value) => (
        <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          {value as string}
        </span>
      ),
    },
    {
      header: "Application Area",
      accessorKey: "applicationArea",
      filterLabel: filter("applicationArea"),
      cell: (value) => <span className="text-sm text-secondary">{value as string}</span>,
    },
    {
      header: "Description",
      accessorKey: "description",
      wrap: true,
      cell: (value) => (
        <span className="text-sm text-secondary-gary">{(value as string) || "—"}</span>
      ),
    },
    {
      header: "Action",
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
