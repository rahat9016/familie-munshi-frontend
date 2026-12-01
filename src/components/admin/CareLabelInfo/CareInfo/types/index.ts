import { ICareLabel } from "@/src/types/careLabel";
import { CareInfoFormType } from "../Schema";

export interface CareInfoFormProps {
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
