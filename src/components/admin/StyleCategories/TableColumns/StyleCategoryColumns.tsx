import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { isStyleCategoryActive, IStyleCategory } from "@/src/types/styleCategory";
import { Eye, FolderOpen, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

export interface StyleCategoryRowActions {
  /** Route of the category's styles page. */
  getHref: (item: IStyleCategory) => string;
  /** Opens the category's styles. */
  onOpen?: (item: IStyleCategory) => void;
  /** Opens the detail modal. Omit to hide (no CATEGORY_VIEW). */
  onView?: (item: IStyleCategory) => void;
  /** Omit to hide (no CATEGORY_UPDATE). */
  onEdit?: (item: IStyleCategory) => void;
  /** Omit to hide (no CATEGORY_DELETE). */
  onDelete?: (item: IStyleCategory) => void;
}

export const GetStyleCategoryColumns = ({
  getHref,
  onOpen,
  onView,
  onEdit,
  onDelete,
}: StyleCategoryRowActions): ColumnDef<IStyleCategory>[] => [
  {
    header: "Category",
    accessorKey: "name",
    cell: (_value, row) => (
      <Link
        href={getHref(row)}
        className="text-blue-700 hover:underline font-medium"
      >
        {row.name}
      </Link>
    ),
  },
  {
    header: "Number of Styles",
    accessorKey: "numberOfStyles",
    align: "center",
  },
  {
    header: "Status",
    accessorKey: "active",
    cell: (_value, row) =>
      isStyleCategoryActive(row) ? (
        <span className="inline-block px-2.5 py-0.5 text-xs font-semibold rounded bg-emerald-100 text-emerald-800">
          Active
        </span>
      ) : (
        <span className="inline-block px-2.5 py-0.5 text-xs font-semibold rounded bg-slate-100 text-slate-700">
          Inactive
        </span>
      ),
  },
  {
    header: "Action",
    accessorKey: "id",
    align: "right",
    cell: (_value, row) => (
      <RowActionsMenu
        label={`Actions for ${row.name}`}
        actions={[
          {
            key: "open",
            label: "Open",
            icon: FolderOpen,
            onSelect: () => onOpen?.(row),
            hidden: !onOpen,
          },
          {
            key: "view",
            label: "View",
            icon: Eye,
            onSelect: () => onView?.(row),
            hidden: !onView,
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
