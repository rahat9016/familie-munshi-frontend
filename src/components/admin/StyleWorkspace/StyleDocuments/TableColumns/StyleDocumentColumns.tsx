import {
  DocumentFileCell,
  DocumentLinkCell,
} from "@/src/components/admin/Documents/shared/DocumentCells";
import {
  documentImageHref,
  documentViewerHref,
} from "@/src/components/admin/Documents/utils/documentUtils";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { IStyleDocument, STYLE_DOCUMENT_TYPES } from "@/src/types/styleWorkspace";
import { Download, ImagePlus, Pencil, Trash2 } from "lucide-react";
import SelectCell from "../../shared/SelectCell";
import { dateTime, shortDate } from "../../utils/workspaceUtils";

export interface StyleDocumentRowActions {
  onPatch: (item: IStyleDocument, patch: Partial<IStyleDocument>) => void;
  onDownload: (item: IStyleDocument) => void;
  onEdit: (item: IStyleDocument) => void;
  onDelete: (item: IStyleDocument) => void;
}

/** Style document columns (PDF "Review of Document" 09.12.26). */
export const GetStyleDocumentColumns = ({
  onPatch,
  onDownload,
  onEdit,
  onDelete,
}: StyleDocumentRowActions): CommentGridColumn<IStyleDocument>[] => [
  {
    key: "name",
    header: "Document",
    minWidth: "min-w-56",
    filterValue: (d) => d.name,
    render: (d) => (
      <DocumentLinkCell label={d.name} href={documentViewerHref(d.id)} />
    ),
  },
  {
    key: "documentType",
    header: "Document Type",
    minWidth: "min-w-40",
    filterValue: (d) => d.documentType,
    render: (d) => (
      <SelectCell
        label="Document type"
        value={d.documentType}
        options={STYLE_DOCUMENT_TYPES}
        clearable={false}
        onChange={(documentType) => onPatch(d, { documentType })}
      />
    ),
  },
  {
    key: "revision",
    header: "Latest Revision",
    minWidth: "min-w-32",
    filterValue: (d) => String(d.revision),
    render: (d) => d.revision,
  },
  {
    key: "revisionCreated",
    header: "Revision Created",
    minWidth: "min-w-44",
    filterValue: (d) => shortDate(d.revisionCreated),
    render: (d) => dateTime(d.revisionCreated),
  },
  {
    key: "revisionDescription",
    header: "Revision Description",
    minWidth: "min-w-72",
    filterValue: (d) => d.revisionDescription,
    render: (d) => (
      <InlineTextCell
        multiline
        value={d.revisionDescription}
        placeholder="Add description"
        ariaLabel="Revision description"
        maxLength={2000}
        onCommit={(revisionDescription) => onPatch(d, { revisionDescription })}
      />
    ),
  },
  {
    key: "file",
    header: "File",
    minWidth: "min-w-56",
    filterValue: (d) => d.file.name,
    render: (d) => <DocumentFileCell file={d.file} onClick={() => onDownload(d)} />,
  },
  {
    key: "image",
    header: "Image",
    minWidth: "min-w-64",
    noPadding: true,
    render: (d) =>
      d.image ? (
        <a
          href={documentImageHref(d.id)}
          target="_blank"
          rel="noopener noreferrer"
          title="Open the image in a new tab"
          className="block h-full min-h-44 cursor-zoom-in"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={d.image}
            alt={d.name}
            className="h-full max-h-80 min-h-44 w-full object-contain"
          />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => onEdit(d)}
          className="flex h-full min-h-44 w-full flex-col items-center justify-center gap-1 bg-light/60 text-xs text-secondary-gary hover:text-primary"
        >
          <ImagePlus className="size-8 opacity-60" /> Add image
        </button>
      ),
  },
  {
    key: "actions",
    header: "Actions",
    align: "right",
    commentable: false,
    render: (d) => (
      <RowActionsMenu
        label={`Actions for ${d.name}`}
        actions={[
          { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit(d) },
          { key: "download", label: "Download", icon: Download, onSelect: () => onDownload(d) },
          { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete(d) },
        ]}
      />
    ),
  },
];
