import { GeneralInfoFormType } from "../Schema";

export interface GeneralInfoFormProps {
  typeSuggestions: string[];
  onSubmit: (data: GeneralInfoFormType) => void;
  onCancel: () => void;
}
