import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { IOtherOption } from "@/src/types/playbook";
import { Pencil, Trash2 } from "lucide-react";
import OtherOptionImageCell from "./OtherOptionImageCell";

export interface OtherOptionRowActions {
  onEdit?: (item: IOtherOption) => void;
  onDelete?: (item: IOtherOption) => void;
  onOpenImage?: (item: IOtherOption, index: number) => void;
  onAddImages?: (item: IOtherOption, files: File[]) => void;
}

export const GetOtherOptionColumns = ({
  onEdit,
  onDelete,
  onOpenImage,
  onAddImages,
}: OtherOptionRowActions = {}): CommentGridColumn<IOtherOption>[] => [
  {
    key: "name",
    header: "Others",
    minWidth: "min-w-40",
    filterValue: (row) => row.name,
    render: (row) => <span className="text-sm font-semibold text-secondary">{row.name}</span>,
  },
  {
    key: "image",
    header: "Image",
    align: "center",
    minWidth: "min-w-24",
    render: (row) => (
      <OtherOptionImageCell
        option={row}
        onOpen={(i) => onOpenImage?.(row, i)}
        onAdd={(files) => onAddImages?.(row, files)}
      />
    ),
  },
  {
    key: "type",
    header: "Others Type",
    minWidth: "min-w-36",
    filterValue: (row) => row.type,
    render: (row) => (
      <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
        {row.type}
      </span>
    ),
  },
  {
    key: "applicationArea",
    header: "Application Area",
    minWidth: "min-w-40",
    filterValue: (row) => row.applicationArea,
    render: (row) => <span className="text-sm text-secondary">{row.applicationArea}</span>,
  },
  {
    key: "description",
    header: "Description",
    minWidth: "min-w-56",
    render: (row) => (
      <span className="text-sm whitespace-normal text-secondary-gary">{row.description || "—"}</span>
    ),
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
