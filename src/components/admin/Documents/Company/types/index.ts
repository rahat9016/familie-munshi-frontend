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

/** Cell whose comment is being edited. */
export interface CompanyDocumentCommentState {
  id: string;
  key: string;
  header: string;
}
