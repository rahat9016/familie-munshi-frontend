import { GeneralInfoFormType } from "../Schema";

export interface GeneralInfoFormProps {
  typeSuggestions: string[];
  onSubmit: (data: GeneralInfoFormType) => void;
  onCancel: () => void;
}

export interface GeneralInfoFormModalProps extends GeneralInfoFormProps {
  isOpen: boolean;
}

export interface GeneralInfoCommentState {
  id: string;
  key: string;
  header: string;
}
