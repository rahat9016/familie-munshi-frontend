import { IShopOrderReturn } from "@/src/types/shopOrder";
import { ReturnFormType } from "../Schema";

/** An order item the customer can pick in a return. */
export interface ReturnChoice {
  lineIndex: number;
  name: string;
  image: string;
  /** Style · Colorway · Size (empty for products that are not a style). */
  sku: string;
  ordered: number;
  /** Pieces not returned yet. */
  left: number;
}

export type ReturnStep = "items" | "reasons";

export interface ReturnFormProps {
  choices: ReturnChoice[];
  onSubmit: (data: ReturnFormType) => void;
  onBack: () => void;
  onCancel: () => void;
}

export interface ReturnItemsFieldProps {
  choices: ReturnChoice[];
}

export interface ReturnItemsFormProps {
  choices: ReturnChoice[];
  onNext: () => void;
  onCancel: () => void;
}

export interface ReturnFormModalProps extends ReturnFormProps {
  /** Open step; undefined = closed. */
  step?: ReturnStep;
  /** Step 1 SAVE: on to REASONS*. */
  onNext: () => void;
}

export interface ReturnedItemsProps {
  returns: IShopOrderReturn[];
  choices: ReturnChoice[];
}

export interface ReturnedItemsModalProps extends ReturnedItemsProps {
  isOpen: boolean;
  onClose: () => void;
}
