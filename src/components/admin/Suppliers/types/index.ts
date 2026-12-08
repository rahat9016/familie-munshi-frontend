import { ISupplier } from "@/src/types/supplier";
import { FactoryFormType } from "../Schema";

export interface FactoryFormProps {
  onSubmit: (data: FactoryFormType) => void;
  onCancel: () => void;
  isEdit?: boolean;
}

export interface FactoryFormModalProps extends FactoryFormProps {
  isOpen: boolean;
}

export interface FactoryFormState {
  open: boolean;
  item?: ISupplier;
}
