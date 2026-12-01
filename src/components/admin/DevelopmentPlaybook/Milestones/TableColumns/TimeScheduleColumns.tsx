import { ColumnFilterSelect } from "@/src/components/admin/shared/ColumnFilterSelect";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { ITimeSchedule } from "@/src/types/playbook";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import {
  durationLabel,
  scheduleRoute,
  totalDuration,
} from "../../utils/playbookUtils";
import { TimeScheduleFilterField, TimeScheduleFilters } from "../types";

export interface TimeScheduleRowActions {
  onOpen?: (item: ITimeSchedule) => void;
  onEdit?: (item: ITimeSchedule) => void;
  onDelete?: (item: ITimeSchedule) => void;
  onDescriptionChange?: (item: ITimeSchedule, value: string) => void;
  filters?: TimeScheduleFilters;
  filterOptions?: Partial<Record<TimeScheduleFilterField, string[]>>;
  onFilterChange?: (field: TimeScheduleFilterField, value: string[]) => void;
}

export const GetTimeScheduleColumns = ({
  onOpen,
  onEdit,
  onDelete,
  onDescriptionChange,
  filters = {},
  filterOptions = {},
  onFilterChange,
}: TimeScheduleRowActions = {}): ColumnDef<ITimeSchedule>[] => {
  const filter = (field: TimeScheduleFilterField) => (
    <ColumnFilterSelect
      value={filters[field] ?? []}
      options={filterOptions[field] ?? []}
      onChange={(value) => onFilterChange?.(field, value)}
    />
  );

  return [
    {
      header: "Time Schedule",
      accessorKey: "name",
      filterLabel: filter("name"),
      cell: (value, row) => (
        <Link
          href={scheduleRoute(row.id)}
          className="text-sm font-semibold text-primary hover:underline"
        >
          {value as string}
        </Link>
      ),
    },
    {
      header: "Collection Type",
      accessorKey: "collectionType",
      filterLabel: filter("collectionType"),
      cell: (value) => (
        <span className="text-sm text-secondary">{value as string}</span>
      ),
    },
    {
      header: "Total Duration",
      accessorKey: "dates",
      align: "center",
      filterLabel: filter("totalDuration"),
      cell: (_v, row) => (
        <span className="text-sm font-medium text-secondary">
          {durationLabel(totalDuration(row.dates))}
        </span>
      ),
    },
    {
      header: "Description",
      accessorKey: "description",
      noPadding: true,
      cell: (_v, row) => (
        <InlineTextCell
          value={row.description}
          placeholder="Description"
          maxLength={200}
          ariaLabel={`Description for ${row.name}`}
          onCommit={(v) => onDescriptionChange?.(row, v)}
        />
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
              key: "open",
              label: "Open milestones",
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
