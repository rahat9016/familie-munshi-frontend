import { ColumnFilterSelect } from "@/src/components/admin/shared/ColumnFilterSelect";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { IPersonnelDocument } from "@/src/types/document";
import { Download, ExternalLink, Pencil, Trash2 } from "lucide-react";
import {
  DocumentFileCell,
  DocumentImageCell,
  DocumentLinkCell,
  DocumentTextCell,
} from "../../../shared/DocumentCells";
import { documentViewerHref } from "../../../utils/documentUtils";
import { PersonnelDocumentFilterField, PersonnelDocumentFilters } from "../types";

export interface PersonnelDocumentRowActions {
  /** Row menu "Open" → reader in a new tab (the name cell is a link). */
  onOpen?: (item: IPersonnelDocument) => void;
  /** File chip → download. */
  onDownload?: (item: IPersonnelDocument) => void;
  /** Image cell → large popup. */
  onPreviewImage?: (item: IPersonnelDocument) => void;
  onEdit?: (item: IPersonnelDocument) => void;
  onDelete?: (item: IPersonnelDocument) => void;
  filters?: PersonnelDocumentFilters;
  filterOptions?: Partial<Record<PersonnelDocumentFilterField, string[]>>;
  onFilterChange?: (field: PersonnelDocumentFilterField, value: string[]) => void;
}

export const GetPersonnelDocumentColumns = ({
  onOpen,
  onDownload,
  onPreviewImage,
  onEdit,
  onDelete,
  filters = {},
  filterOptions = {},
  onFilterChange,
}: PersonnelDocumentRowActions = {}): ColumnDef<IPersonnelDocument>[] => {
  const filter = (field: PersonnelDocumentFilterField) => (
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
      wrap: true,
      cell: (_v, row) => (
        <DocumentLinkCell label={row.name} href={documentViewerHref(row.id)} />
      ),
    },
    {
      header: "Document Type",
      accessorKey: "documentType",
      filterLabel: filter("documentType"),
      cell: (value) => <span className="text-sm text-secondary">{value as string}</span>,
    },
    {
      header: "Description",
      accessorKey: "description",
      filterLabel: filter("description"),
      wrap: true,
      cell: (value) => <DocumentTextCell value={value as string} />,
    },
    {
      header: "File",
      accessorKey: "file",
      filterLabel: filter("file"),
      wrap: true,
      cell: (_v, row) => (
        <DocumentFileCell file={row.file} onClick={() => onDownload?.(row)} />
      ),
    },
    {
      header: "Person's Name",
      accessorKey: "personName",
      filterLabel: filter("personName"),
      cell: (value) => (
        <span className="text-sm font-medium text-secondary">{value as string}</span>
      ),
    },
    {
      header: "Image",
      accessorKey: "image",
      align: "center",
      cell: (_v, row) => (
        <DocumentImageCell
          src={row.image}
          alt={row.name}
          onClick={() => onPreviewImage?.(row)}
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
              label: "Open",
              icon: ExternalLink,
              onSelect: () => onOpen?.(row),
              hidden: !onOpen,
            },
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
