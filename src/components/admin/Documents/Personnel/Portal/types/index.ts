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

export type PersonnelDocumentFilterField = "name" | "documentType" | "description" | "file" | "personName";

export type PersonnelDocumentFilters = Partial<Record<PersonnelDocumentFilterField, string[]>>;
