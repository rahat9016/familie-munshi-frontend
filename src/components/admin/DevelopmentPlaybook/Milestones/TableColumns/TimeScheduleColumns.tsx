import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ITimeSchedule } from "@/src/types/playbook";
import { formatDateTime } from "@/src/utils/formatDateTime";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { durationLabel, scheduleRoute, totalDuration } from "../../utils/playbookUtils";

export interface TimeScheduleRowActions {
  onOpen?: (item: ITimeSchedule) => void;
  onEdit?: (item: ITimeSchedule) => void;
  onDelete?: (item: ITimeSchedule) => void;
  onDescriptionChange?: (item: ITimeSchedule, value: string) => void;
}

const modifiedOf = (row: ITimeSchedule) => formatDateTime(row.modifiedAt ?? row.createdAt);

export const GetTimeScheduleColumns = ({
  onOpen,
  onEdit,
  onDelete,
  onDescriptionChange,
}: TimeScheduleRowActions = {}): CommentGridColumn<ITimeSchedule>[] => [
  {
    key: "name",
    header: "Time Schedule",
    minWidth: "min-w-48",
    filterValue: (row) => row.name,
    render: (row) => (
      <Link href={scheduleRoute(row.id)} className="text-sm font-semibold text-primary hover:underline">
        {row.name}
      </Link>
    ),
  },
  {
    key: "collectionType",
    header: "Collection Type",
    minWidth: "min-w-36",
    filterValue: (row) => row.collectionType,
    render: (row) => <span className="text-sm text-secondary">{row.collectionType}</span>,
  },
  {
    key: "totalDuration",
    header: "Total Duration",
    align: "center",
    minWidth: "min-w-32",
    filterValue: (row) => durationLabel(totalDuration(row.dates)),
    render: (row) => (
      <span className="text-sm font-medium text-secondary">{durationLabel(totalDuration(row.dates))}</span>
    ),
  },
  {
    key: "description",
    header: "Description",
    minWidth: "min-w-56",
    noPadding: true,
    render: (row) => (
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
    key: "modified",
    header: "Modified",
    minWidth: "min-w-40",
    filterValue: modifiedOf,
    render: (row) => <span className="text-sm text-secondary-gary">{modifiedOf(row)}</span>,
  },
  {
    key: "actions",
    header: "Action",
    align: "right",
    commentable: false,
    render: (row) => (
      <RowActionsMenu
        label={`Actions for ${row.name}`}
        actions={[
          { key: "open", label: "Open milestones", icon: ExternalLink, onSelect: () => onOpen?.(row), hidden: !onOpen },
          { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(row), hidden: !onEdit },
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
