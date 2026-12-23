import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { Copy, ExternalLink, FileText, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import PreviewThumb from "@/src/components/shared/ImagePreviewModal/PreviewThumb";
import { sizeRangeRoute, templateRoute } from "../../utils/sizeChartUtils";
import { TemplateRow } from "../types";
import { STATUS_BADGE } from "../utils/templateFormData";

export interface TemplateRowActions {
  onOpen?: (item: TemplateRow) => void;
  onEdit?: (item: TemplateRow) => void;
  onDuplicate?: (item: TemplateRow) => void;
  onDelete?: (item: TemplateRow) => void;
}

const muted = (v: string) => (
  <span className="text-sm text-secondary">{v || "—"}</span>
);

export const GetTemplateColumns = ({
  onOpen,
  onEdit,
  onDuplicate,
  onDelete,
}: TemplateRowActions = {}): CommentGridColumn<TemplateRow>[] => [
  {
    key: "name",
    minWidth: "min-w-56",
    header: "Size Chart Template",
    filterValue: (row) => row.name,
    render: (row) => (
      <div className="min-w-44 space-y-1">
        <Link
          href={templateRoute(row.id)}
          className="block break-words text-sm font-semibold text-primary hover:underline"
        >
          {row.name}
        </Link>
        <span
          className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_BADGE[row.status]}`}
        >
          {row.status}
        </span>
      </div>
    ),
  },
  {
    key: "category",
    minWidth: "min-w-28",
    header: "Category",
    filterValue: (row) => row.category,
    render: (row) => muted(row.category),
  },
  {
    key: "fit",
    minWidth: "min-w-28",
    header: "Fit",
    filterValue: (row) => row.fit,
    render: (row) => (
      <span className="text-sm font-medium text-secondary">{row.fit}</span>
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
        title={`Size Chart Template · ${row.name}`}
        className="size-16"
      />
    ),
  },
  {
    key: "gprDescription",
    header: "GPR Description",
    filterValue: (row) => row.gprDescription,
    render: (row) => (
      <p className="line-clamp-4 min-w-48 whitespace-pre-line text-xs leading-relaxed text-secondary-gary">
        {row.gprDescription || "—"}
      </p>
    ),
  },
  {
    key: "gprHistory",
    header: "GPR History",
    filterValue: (row) => row.gprHistory,
    render: (row) => (
      <p className="line-clamp-3 min-w-36 text-xs text-secondary-gary">
        {row.gprHistory || "—"}
      </p>
    ),
  },
  {
    key: "sizeRangeName",
    minWidth: "min-w-28",
    header: "Size Range",
    filterValue: (row) => row.sizeRangeName,
    render: (row) =>
      row.sizeRangeName ? (
        <Link
          href={sizeRangeRoute(row.sizeRangeId)}
          className="text-sm text-primary hover:underline"
        >
          {row.sizeRangeName}
        </Link>
      ) : (
        <span className="text-sm text-rose-500">Missing</span>
      ),
  },
  {
    key: "selectedSizes",
    header: "Selected Sizes",
    filterValue: (row) => row.selectedSizes,
    render: (row) =>
      row.selectedSizes.length ? (
        <span className="flex min-w-40 max-w-72 flex-wrap gap-1">
          {row.selectedSizes.map((size) => (
            <span
              key={size}
              className="rounded border border-light-dark bg-white px-1.5 py-0.5 text-xs font-medium text-secondary"
            >
              {size}
            </span>
          ))}
        </span>
      ) : (
        <span className="text-sm text-secondary-gary">—</span>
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
    key: "division",
    minWidth: "min-w-24",
    header: "Division",
    filterValue: (row) => row.division,
    render: (row) => muted(row.division),
  },
  {
    key: "documents",
    header: "Documents",
    filterValue: (row) => row.documents.map((d) => d.name),
    render: (row) =>
      row.documents.length ? (
        <ul className="min-w-44 space-y-0.5">
          {row.documents.slice(0, 3).map((d) => (
            <li
              key={d.id}
              className="flex items-center gap-1 truncate text-xs text-primary"
            >
              <FileText className="size-3 shrink-0" />
              <span className="truncate">{d.name}</span>
            </li>
          ))}
          {row.documents.length > 3 && (
            <li className="text-xs text-secondary-gary">
              +{row.documents.length - 3} more
            </li>
          )}
        </ul>
      ) : (
        <span className="text-xs text-secondary-gary">—</span>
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
            label: "Open chart",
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
