import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { IPersonnelDocument } from "@/src/types/document";
import {
  documentActionsColumn,
  documentDescriptionColumn,
  documentFileColumn,
  documentImageColumn,
  documentModifiedColumn,
  documentNameColumn,
  documentTypeColumn,
  DocumentGridActions,
} from "../../../shared/documentGridColumns";

export type PersonnelDocumentRowActions = DocumentGridActions<IPersonnelDocument>;

/** Document → Personnel → Portal grid. Click a name to read it in this tab. */
export const GetPersonnelDocumentColumns = (
  actions: PersonnelDocumentRowActions = {}
): CommentGridColumn<IPersonnelDocument>[] => [
  documentNameColumn(),
  documentTypeColumn(),
  documentDescriptionColumn("Description"),
  documentFileColumn(actions.onDownload),
  {
    key: "personName",
    header: "Person's Name",
    minWidth: "min-w-40",
    filterValue: (d) => d.personName,
    render: (d) => <span className="text-sm font-medium text-secondary">{d.personName}</span>,
  },
  documentImageColumn(actions.onPreviewImage),
  documentModifiedColumn(),
  documentActionsColumn(actions),
];
