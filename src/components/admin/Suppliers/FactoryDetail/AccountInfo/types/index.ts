import { ISupplier } from "@/src/types/supplier";
import { AccountInfoFormType } from "../Schema";

export interface AccountInfoProps {
  supplier: ISupplier;
  /** Name stored as "saved by". */
  savedBy: string;
}

export interface AccountInfoFormProps {
  editing: boolean;
  onSubmit: (data: AccountInfoFormType) => void;
  onEdit: () => void;
  onCancel: () => void;
}

export type AccountInfoField = keyof AccountInfoFormType;
