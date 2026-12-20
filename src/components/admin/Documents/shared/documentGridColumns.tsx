import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { IStoredFile } from "@/src/types/document";
import { ICellComment } from "@/src/types/common/cellComment";
import { formatDateTime } from "@/src/utils/formatDateTime";
import { Download, FileSearch, Pencil, Trash2 } from "lucide-react";
import { documentViewerHref } from "../utils/documentUtils";
import {
  DocumentFileCell,
  DocumentImageCell,
  DocumentLinkCell,
  DocumentTextCell,
} from "./DocumentCells";

/** Fields every library document (company / personnel) has. */
export interface GridDocument {
  id: string;
  name: string;
  documentType: string;
  description: string;
  file?: IStoredFile;
  image?: string;
  createdAt: string;
  modifiedAt?: string;
  cellComments?: Record<string, ICellComment>;
}

export interface DocumentGridActions<T> {
  /** Row menu "Open" → reader in this tab (the name cell is a link too). */
  onOpen?: (item: T) => void;
  /** File chip → download. */
  onDownload?: (item: T) => void;
  /** Image cell → large popup. */
  onPreviewImage?: (item: T) => void;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
}

const modifiedOf = (d: GridDocument) => formatDateTime(d.modifiedAt ?? d.createdAt);

export const documentNameColumn = <T extends GridDocument>(): CommentGridColumn<T> => ({
  key: "name",
  header: "Document",
  minWidth: "min-w-60",
  filterValue: (d) => d.name,
  render: (d) => <DocumentLinkCell label={d.name} href={documentViewerHref(d.id)} newTab={false} />,
});

export const documentTypeColumn = <T extends GridDocument>(): CommentGridColumn<T> => ({
  key: "documentType",
  header: "Document Type",
  minWidth: "min-w-40",
  filterValue: (d) => d.documentType,
  render: (d) => <span className="text-sm text-secondary">{d.documentType}</span>,
});

export const documentDescriptionColumn = <T extends GridDocument>(
  header: string
): CommentGridColumn<T> => ({
  key: "description",
  header,
  minWidth: "min-w-56",
  filterValue: (d) => d.description,
  render: (d) => <DocumentTextCell value={d.description} />,
});

export const documentFileColumn = <T extends GridDocument>(
  onDownload?: (item: T) => void
): CommentGridColumn<T> => ({
  key: "file",
  header: "File",
  minWidth: "min-w-48",
  filterValue: (d) => d.file?.name ?? "",
  render: (d) => <DocumentFileCell file={d.file} onClick={() => onDownload?.(d)} />,
});

export const documentImageColumn = <T extends GridDocument>(
  onPreviewImage?: (item: T) => void
): CommentGridColumn<T> => ({
  key: "image",
  header: "Image",
  align: "center",
  render: (d) => (
    <DocumentImageCell src={d.image} alt={d.name} onClick={() => onPreviewImage?.(d)} />
  ),
});

export const documentModifiedColumn = <T extends GridDocument>(): CommentGridColumn<T> => ({
  key: "modified",
  header: "Modified",
  minWidth: "min-w-40",
  filterValue: modifiedOf,
  render: modifiedOf,
});

export const documentActionsColumn = <T extends GridDocument>({
  onOpen,
  onDownload,
  onEdit,
  onDelete,
}: DocumentGridActions<T>): CommentGridColumn<T> => ({
  key: "actions",
  header: "Action",
  align: "right",
  commentable: false,
  render: (d) => (
    <RowActionsMenu
      label={`Actions for ${d.name}`}
      actions={[
        { key: "open", label: "Open", icon: FileSearch, onSelect: () => onOpen?.(d), hidden: !onOpen },
        { key: "download", label: "Download", icon: Download, onSelect: () => onDownload?.(d), hidden: !onDownload },
        { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(d), hidden: !onEdit },
        { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete?.(d), hidden: !onDelete },
      ]}
    />
  ),
});
