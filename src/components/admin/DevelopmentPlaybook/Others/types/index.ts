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


export interface OtherOptionImageCellProps {
  option: IOtherOption;
  /** Open the big picture view at this picture. */
  onOpen: (index: number) => void;
  /** Image files dropped on the cell. */
  onAdd: (files: File[]) => void;
}

export interface OtherOptionPreviewState {
  id: string;
  index: number;
}

export interface OtherOptionCommentState {
  id: string;
  key: string;
  header: string;
}
