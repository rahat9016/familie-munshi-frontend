import { ISupplier, ISupplierDocument } from "@/src/types/supplier";
import { RenameDocumentFormType } from "../Schema";

export interface FactoryDocumentsProps {
  supplier: ISupplier;
  addedBy: string;
}

export interface RenameDocumentFormProps {
  /** Kept after the name, e.g. ".pdf" — not editable. */
  extension: string;
  onSubmit: (data: RenameDocumentFormType) => void;
  onCancel: () => void;
}

export interface RenameDocumentModalProps extends RenameDocumentFormProps {
  isOpen: boolean;
}

export interface SupplierDocumentViewerProps {
  supplierId: string;
  documentId: string;
}

export interface DocumentRowActions {
  onRename: (doc: ISupplierDocument) => void;
  onDownload: (doc: ISupplierDocument) => void;
  onDelete: (doc: ISupplierDocument) => void;
}

export interface DocumentCommentState {
  id: string;
  key: string;
  header: string;
}
