import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { Checkbox } from "@/src/components/ui/checkbox";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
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
}: PomRowActions = {}): CommentGridColumn<IPom>[] => [
  {
    key: "code",
    header: "POM",
    filterValue: (row) => row.code,
    render: (row) => (
      <button
        type="button"
        onClick={() => onEdit?.(row)}
        className="font-mono text-sm font-semibold text-primary hover:underline"
      >
        {row.code || "(Unnamed)"}
      </button>
    ),
  },
  {
    key: "image",
    header: "Image",
    align: "center",
    render: (row) => (
      <PreviewThumb
        src={row.image}
        alt={`POM ${row.code}`}
        title={`POM ${row.code}${row.description ? ` · ${row.description}` : ""}`}
        className="size-16"
        size="roomy"
      />
    ),
  },
  {
    key: "description",
    header: "Description",
    minWidth: "min-w-56",
    filterValue: (row) => row.description,
    render: (row) => (
      <span className="text-sm text-secondary">{row.description}</span>
    ),
  },
  {
    key: "active",
    header: "Active",
    align: "center",
    filterValue: (row) => (row.active ? "Active" : "Inactive"),
    render: (row) => (
      <Checkbox
        checked={row.active}
        aria-label={`POM ${row.code} active`}
        onCheckedChange={(v) => onActiveChange?.(row, v === true)}
      />
    ),
  },
  {
    key: "actions",
    header: "Action",
    align: "right",
    commentable: false,
    render: (row) => (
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
