import { ISize } from "@/src/types/sizeChart";
import { SizeFormType } from "../Schema";

export interface SizeFormProps {
  onSubmit: (data: SizeFormType) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export interface SizeFormModalProps extends SizeFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface SizeFormState {
  open: boolean;
  item?: ISize;
}

export type SizeFilterField = "name" | "dimensionType" | "priceTag";

export type SizeFilters = Partial<Record<SizeFilterField, string[]>>;
