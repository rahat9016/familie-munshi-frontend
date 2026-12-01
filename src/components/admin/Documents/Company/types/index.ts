import { ICompanyDocument } from "@/src/types/document";
import { CompanyDocumentFormType } from "../Schema";

export interface CompanyDocumentFormProps {
  onSubmit: (data: CompanyDocumentFormType) => void;
  onCancel: () => void;
  isPending?: boolean;
  currentFileName?: string;
}

export interface CompanyDocumentFormModalProps extends CompanyDocumentFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface CompanyDocumentFormState {
  open: boolean;
  item?: ICompanyDocument;
}

export type CompanyDocumentFilterField = "name" | "documentType" | "description" | "file";

export type CompanyDocumentFilters = Partial<Record<CompanyDocumentFilterField, string[]>>;
