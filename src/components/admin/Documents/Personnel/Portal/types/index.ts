import { IPersonnelDocument } from "@/src/types/document";
import { PersonnelDocumentFormType } from "../Schema";

export interface PersonnelDocumentFormProps {
  onSubmit: (data: PersonnelDocumentFormType) => void;
  onCancel: () => void;
  isPending?: boolean;
  currentFileName?: string;
}

export interface PersonnelDocumentFormModalProps extends PersonnelDocumentFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface PersonnelDocumentFormState {
  open: boolean;
  item?: IPersonnelDocument;
}

/** Cell whose comment is being edited. */
export interface PersonnelDocumentCommentState {
  id: string;
  key: string;
  header: string;
}
