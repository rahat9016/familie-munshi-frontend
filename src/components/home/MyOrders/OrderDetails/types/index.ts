import { ReturnFormType } from "../Schema";

export interface ReturnFormProps {
  /** Pieces in the order. */
  maxQty: number;
  onSubmit: (data: ReturnFormType) => void;
  onCancel: () => void;
}

export interface ReturnFormModalProps extends ReturnFormProps {
  isOpen: boolean;
}
