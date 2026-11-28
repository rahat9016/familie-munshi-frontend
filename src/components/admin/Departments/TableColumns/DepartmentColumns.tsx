import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { IDepartment, isDepartmentActive } from "@/src/types/department";
import { Eye, FolderOpen, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

export interface DepartmentRowActions {
  /** Route of the department's categories page. */
  getHref: (item: IDepartment) => string;
  /** Opens the department's categories. */
  onOpen?: (item: IDepartment) => void;
  /** Opens the detail modal. Omit to hide (no DEPARTMENT_VIEW). */
  onView?: (item: IDepartment) => void;
  /** Omit to hide (no DEPARTMENT_UPDATE). */
  onEdit?: (item: IDepartment) => void;
  /** Omit to hide (no DEPARTMENT_DELETE). */
  onDelete?: (item: IDepartment) => void;
}

export const GetDepartmentColumns = ({
  getHref,
  onOpen,
  onView,
  onEdit,
  onDelete,
}: DepartmentRowActions): ColumnDef<IDepartment>[] => [
  {
    header: "Department",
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
    header: "Categories",
    accessorKey: "categories",
    wrap: true,
    cell: (_value, row) => (
      <span className="text-xs leading-relaxed text-secondary-gary">
        {row.categories?.length ? row.categories.join(", ") : "—"}
      </span>
    ),
  },
  {
    header: "Status",
    accessorKey: "active",
    cell: (_value, row) =>
      isDepartmentActive(row) ? (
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
