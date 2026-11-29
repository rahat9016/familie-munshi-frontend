import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { Copy, ExternalLink, FileText, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import Thumb from "../../shared/Thumb";
import { sizeRangeRoute, templateRoute } from "../../utils/sizeChartUtils";
import { TemplateRow } from "../types";
import { STATUS_BADGE } from "../utils/templateFormData";

export interface TemplateRowActions {
  onOpen?: (item: TemplateRow) => void;
  onEdit?: (item: TemplateRow) => void;
  onDuplicate?: (item: TemplateRow) => void;
  onDelete?: (item: TemplateRow) => void;
}

const muted = (v: unknown) => (
  <span className="text-sm text-secondary">{(v as string) || "—"}</span>
);

export const GetTemplateColumns = ({
  onOpen,
  onEdit,
  onDuplicate,
  onDelete,
}: TemplateRowActions = {}): ColumnDef<TemplateRow>[] => [
  {
    header: "Size Chart Template",
    accessorKey: "name",
    wrap: true,
    cell: (value, row) => (
      <div className="min-w-44 space-y-1">
        <Link
          href={templateRoute(row.id)}
          className="block break-all text-sm font-semibold text-primary hover:underline"
        >
          {value as string}
        </Link>
        <span
          className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_BADGE[row.status]}`}
        >
          {row.status}
        </span>
      </div>
    ),
  },
  { header: "Category", accessorKey: "category", cell: muted },
  {
    header: "Fit",
    accessorKey: "fit",
    cell: (v) => (
      <span className="text-sm font-medium text-secondary">{v as string}</span>
    ),
  },
  {
    header: "Image",
    accessorKey: "image",
    align: "center",
    cell: (v, row) => (
      <Thumb src={v as string | undefined} alt={row.name} className="size-16" />
    ),
  },
  {
    header: "GPR Description",
    accessorKey: "gprDescription",
    wrap: true,
    cell: (v) => (
      <p className="line-clamp-4 min-w-48 whitespace-pre-line text-xs leading-relaxed text-secondary-gary">
        {(v as string) || "—"}
      </p>
    ),
  },
  {
    header: "GPR History",
    accessorKey: "gprHistory",
    wrap: true,
    cell: (v) => (
      <p className="line-clamp-3 min-w-36 text-xs text-secondary-gary">
        {(v as string) || "—"}
      </p>
    ),
  },
  {
    header: "Size Range",
    accessorKey: "sizeRangeName",
    cell: (v, row) =>
      v ? (
        <Link
          href={sizeRangeRoute(row.sizeRangeId)}
          className="text-sm text-primary hover:underline"
        >
          {v as string}
        </Link>
      ) : (
        <span className="text-sm text-rose-500">Missing</span>
      ),
  },
  {
    header: "Selected Sizes",
    accessorKey: "selectedSizes",
    wrap: true,
    cell: (v) => (
      <span className="line-clamp-2 min-w-32 text-sm text-secondary">
        {(v as string) || "—"}
      </span>
    ),
  },
  {
    header: "Default Size",
    accessorKey: "defaultSize",
    align: "center",
    cell: (v) =>
      v ? (
        <span className="rounded-md bg-secondary/5 px-2 py-0.5 text-sm font-semibold text-secondary">
          {v as string}
        </span>
      ) : (
        "—"
      ),
  },
  { header: "Division", accessorKey: "division", cell: muted },
  {
    header: "Documents",
    accessorKey: "documents",
    wrap: true,
    cell: (_v, row) =>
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
    header: "Actions",
    accessorKey: "id",
    align: "right",
    cell: (_v, row) => (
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
