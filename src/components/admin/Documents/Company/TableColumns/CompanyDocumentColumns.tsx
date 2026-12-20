import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { ICompanyDocument } from "@/src/types/document";
import {
  documentActionsColumn,
  documentDescriptionColumn,
  documentFileColumn,
  documentImageColumn,
  documentModifiedColumn,
  documentNameColumn,
  documentTypeColumn,
  DocumentGridActions,
} from "../../shared/documentGridColumns";

export type CompanyDocumentRowActions = DocumentGridActions<ICompanyDocument>;

/** Document → Company grid. Click a name to read it in this tab. */
export const GetCompanyDocumentColumns = (
  actions: CompanyDocumentRowActions = {}
): CommentGridColumn<ICompanyDocument>[] => [
  documentNameColumn(),
  documentTypeColumn(),
  documentDescriptionColumn("Revision Description"),
  documentFileColumn(actions.onDownload),
  documentImageColumn(actions.onPreviewImage),
  documentModifiedColumn(),
  documentActionsColumn(actions),
];
