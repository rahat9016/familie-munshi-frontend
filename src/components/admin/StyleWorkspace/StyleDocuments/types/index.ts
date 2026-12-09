import { StyleDocumentFormType } from "../Schema";

export interface StyleDocumentFormProps {
  onSubmit: (data: StyleDocumentFormType) => void;
  onCancel: () => void;
  isPending?: boolean;
  currentFileName?: string;
}

export interface StyleDocumentFormModalProps extends StyleDocumentFormProps {
  isOpen: boolean;
}
