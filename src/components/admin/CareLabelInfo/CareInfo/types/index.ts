import { ICareLabel } from "@/src/types/careLabel";
import { CareInfoFormType } from "../Schema";

export interface CareInfoLanguagesFieldProps {
  /** Chip languages + any added with "+", in chip order. */
  languages: string[];
  /** "+": remember a new language so it shows as a chip. */
  onAddLanguage: (language: string) => void;
}

export interface CareInfoFormProps extends CareInfoLanguagesFieldProps {
  onSubmit: (data: CareInfoFormType) => void;
  onCancel: () => void;
}

export interface CareInfoFormModalProps extends CareInfoFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface CareInfoFormState {
  open: boolean;
  item?: ICareLabel;
}

export interface CareInfoCommentState {
  id: string;
  key: string;
  header: string;
}
