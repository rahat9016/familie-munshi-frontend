import { formatBytes } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ISupplierDocument } from "@/src/types/supplier";
import { format } from "date-fns";
import { Download, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { DocumentRowActions } from "../types";
import { supplierDocumentRoute } from "../utils/supplierDocumentFormData";

const addedOf = (d: ISupplierDocument) => format(new Date(d.addedAt), "dd MMM yyyy, HH:mm");

/** Factory → Document grid: click a name to read it; ⋮ = Rename / Download / Delete. */
export const GetSupplierDocumentColumns = (
  supplierId: string,
  { onRename, onDownload, onDelete }: DocumentRowActions
): CommentGridColumn<ISupplierDocument>[] => [
  {
    key: "name",
    header: "Documents",
    minWidth: "min-w-60",
    filterValue: (d) => d.file.name,
    render: (d) => (
      <Link
        href={supplierDocumentRoute(supplierId, d.id)}
        title="Open"
        className="font-medium text-secondary-dark hover:text-primary hover:underline"
      >
        {d.file.name}
      </Link>
    ),
  },
  { key: "type", header: "Type", filterValue: (d) => d.file.type, render: (d) => d.file.type },
  { key: "size", header: "Size", align: "right", render: (d) => formatBytes(d.file.size) },
  { key: "added", header: "Added", minWidth: "min-w-40", filterValue: addedOf, render: addedOf },
  { key: "addedBy", header: "Added By", minWidth: "min-w-36", filterValue: (d) => d.addedBy, render: (d) => d.addedBy },
  {
    key: "actions",
    header: "Action",
    align: "right",
    commentable: false,
    render: (d) => (
      <RowActionsMenu
        label={`Actions for ${d.file.name}`}
        actions={[
          { key: "rename", label: "Rename", icon: Pencil, onSelect: () => onRename(d) },
          { key: "download", label: "Download", icon: Download, onSelect: () => onDownload(d) },
          { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete(d) },
        ]}
      />
    ),
  },
];
