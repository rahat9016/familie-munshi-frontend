import { DimensionType, ISize, ISizeRange } from "@/src/types/sizeChart";
import { SizeRangeFormType } from "../Schema";

export interface SizeRangeFormProps {
  onSubmit: (data: SizeRangeFormType) => void;
  onCancel: () => void;
  /** Every master size of dimension "Size" — default size options. */
  sizeOptions: string[];
  isPending?: boolean;
}

export interface SizeRangeFormModalProps extends SizeRangeFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface SizeRangeFormState {
  open: boolean;
  item?: ISizeRange;
}

export interface SelectSizesModalProps {
  /** Dimension being picked; undefined = closed. */
  dimension?: DimensionType;
  /** Master sizes of that dimension. */
  sizes: ISize[];
  selected: string[];
  onSave: (names: string[]) => void;
  onClose: () => void;
}

/** Which range + dimension the Select Sizes modal is editing. */
export interface SizePickerState {
  rangeId: string;
  dimension: DimensionType;
}
