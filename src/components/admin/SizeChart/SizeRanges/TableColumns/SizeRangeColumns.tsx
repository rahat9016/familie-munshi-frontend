import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { ISizeRange } from "@/src/types/sizeChart";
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
}: SizeRangeRowActions = {}): CommentGridColumn<ISizeRange>[] => [
  {
    key: "name",
    header: "Size Range",
    filterValue: (row) => row.name,
    render: (row) => (
      <Link
        href={sizeRangeRoute(row.id)}
        className="text-sm font-semibold text-primary hover:underline"
      >
        {row.name}
      </Link>
    ),
  },
  {
    key: "image",
    header: "Image",
    align: "center",
    render: (row) => (
      <PreviewThumb
        src={row.image}
        alt={row.name}
        title={`Size Range · ${row.name}`}
        className="size-16"
      />
    ),
  },
  {
    key: "defaultSize",
    header: "Default Size",
    align: "center",
    filterValue: (row) => row.defaultSize,
    render: (row) =>
      row.defaultSize ? (
        <span className="rounded-md bg-secondary/5 px-2 py-0.5 text-sm font-semibold text-secondary">
          {row.defaultSize}
        </span>
      ) : (
        "—"
      ),
  },
  {
    key: "grading",
    header: "Grading",
    align: "center",
    filterValue: (row) => (row.grading ? "Yes" : "No"),
    render: (row) =>
      row.grading ? (
        <Check className="mx-auto size-4 text-primary" aria-label="Yes" />
      ) : (
        <Minus className="mx-auto size-4 text-secondary-gary" aria-label="No" />
      ),
  },
  {
    key: "sizes",
    header: "Sizes",
    filterValue: (row) => rangeSizes(row),
    render: (row) => {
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
    key: "dimensional",
    header: "Dimensional",
    filterValue: (row) => dimensionalLabel(row.dimensional),
    render: (row) => (
      <span className="text-sm text-secondary">
        {dimensionalLabel(row.dimensional)}
      </span>
    ),
  },
  {
    key: "actions",
    header: "Actions",
    align: "right",
    commentable: false,
    render: (row) => (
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
