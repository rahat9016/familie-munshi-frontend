import { IOtherOption } from "@/src/types/playbook";
import { OtherOptionFormType } from "../Schema";

export interface OtherOptionFormProps {
  onSubmit: (data: OtherOptionFormType) => void;
  onCancel: () => void;
  isPending?: boolean;
  /** Existing list names (e.g. "Fit") suggested in the type field. */
  typeSuggestions: string[];
}

export interface OtherOptionFormModalProps extends OtherOptionFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface OtherOptionTypeFieldProps {
  suggestions: string[];
}

export interface OtherOptionFormState {
  open: boolean;
  item?: IOtherOption;
}

export type OtherOptionFilterField = "name" | "type" | "applicationArea";

export type OtherOptionFilters = Partial<Record<OtherOptionFilterField, string[]>>;
