import { ColumnFilterSelect } from "@/src/components/admin/shared/ColumnFilterSelect";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { ICompanyDocument } from "@/src/types/document";
import { Download, Pencil, Trash2 } from "lucide-react";
import {
  DocumentFileCell,
  DocumentImageCell,
  DocumentLinkCell,
} from "../../shared/DocumentCells";
import { CompanyDocumentFilterField, CompanyDocumentFilters } from "../types";

export interface CompanyDocumentRowActions {
  onDownload?: (item: ICompanyDocument) => void;
  onEdit?: (item: ICompanyDocument) => void;
  onDelete?: (item: ICompanyDocument) => void;
  filters?: CompanyDocumentFilters;
  filterOptions?: Partial<Record<CompanyDocumentFilterField, string[]>>;
  onFilterChange?: (field: CompanyDocumentFilterField, value: string[]) => void;
}

export const GetCompanyDocumentColumns = ({
  onDownload,
  onEdit,
  onDelete,
  filters = {},
  filterOptions = {},
  onFilterChange,
}: CompanyDocumentRowActions = {}): ColumnDef<ICompanyDocument>[] => {
  const filter = (field: CompanyDocumentFilterField) => (
    <ColumnFilterSelect
      value={filters[field] ?? []}
      options={filterOptions[field] ?? []}
      onChange={(value) => onFilterChange?.(field, value)}
    />
  );

  return [
    {
      header: "Document",
      accessorKey: "name",
      filterLabel: filter("name"),
      cell: (_v, row) => (
        <DocumentLinkCell label={row.name} onClick={() => onDownload?.(row)} />
      ),
    },
    {
      header: "Document Type",
      accessorKey: "documentType",
      filterLabel: filter("documentType"),
      cell: (value) => <span className="text-sm text-secondary">{value as string}</span>,
    },
    {
      header: "Revision Description",
      accessorKey: "description",
      filterLabel: filter("description"),
      cell: (value) => (
        <span className="text-sm text-secondary-gary">{(value as string) || "—"}</span>
      ),
    },
    {
      header: "File",
      accessorKey: "file",
      filterLabel: filter("file"),
      cell: (_v, row) => (
        <DocumentFileCell file={row.file} onClick={() => onDownload?.(row)} />
      ),
    },
    {
      header: "Image",
      accessorKey: "image",
      align: "center",
      cell: (_v, row) => <DocumentImageCell src={row.image} alt={row.name} />,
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
              key: "download",
              label: "Download",
              icon: Download,
              onSelect: () => onDownload?.(row),
              hidden: !onDownload,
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
