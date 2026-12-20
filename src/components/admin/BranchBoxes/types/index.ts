import { IBranchBox, StockMoveReason } from "@/src/types/branchBox";
import { ErrorType } from "@/src/types/common/common";
import { BoxFormType, StockMoveFormType } from "../Schema";

export interface BoxFormProps {
  onSubmit: (data: BoxFormType) => void;
  onCancel: () => void;
  isEditMode?: boolean;
  error?: ErrorType | null;
  isPending?: boolean;
}

export interface BoxFormModalProps extends BoxFormProps {
  isOpen: boolean;
}

export interface StockMoveFormProps {
  /** Box the pieces go in / come out of (its items fill "take out" choices). */
  box: IBranchBox;
  onSubmit: (data: StockMoveFormType) => void;
  onCancel: () => void;
  error?: ErrorType | null;
}

export interface StockMoveFormModalProps extends Omit<StockMoveFormProps, "box"> {
  box?: IBranchBox;
}

export interface BoxViewModalProps {
  box?: IBranchBox;
  onClose: () => void;
}

/** Form modal state: open + optional row (row = edit, none = create). */
export interface BoxFormState {
  open: boolean;
  item?: IBranchBox;
}

export interface StockMoveState {
  box?: IBranchBox;
  reason?: StockMoveReason;
}
