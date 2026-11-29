import { IPom } from "@/src/types/sizeChart";
import { PomFormType } from "../Schema";

export interface PomFormProps {
  onSubmit: (data: PomFormType) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export interface PomFormModalProps extends PomFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface PomFormState {
  open: boolean;
  item?: IPom;
}
