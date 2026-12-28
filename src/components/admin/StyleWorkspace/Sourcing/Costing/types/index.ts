import { ISupplierQuote } from "@/src/types/styleWorkspace";
import { QuoteFormType } from "../Schema";

export interface QuoteFormProps {
  onSubmit: (data: QuoteFormType) => void;
  onCancel: () => void;
  srOptions: string[];
  /** Every created supplier (Supplier page). */
  supplierOptions: string[];
  /** Development Playbook → Others, type "Transport Mode". */
  transportOptions: string[];
  /** The style's active colorways. */
  colorOptions: string[];
  isPending?: boolean;
}

export interface QuoteFormModalProps extends QuoteFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface QuoteFormState {
  open: boolean;
  item?: ISupplierQuote;
}

export interface CostScenarioProps {
  articleId: string;
  quote: ISupplierQuote;
  /** Approved quotes open read-only. */
  readOnly: boolean;
  onChange: (patch: Partial<ISupplierQuote>) => void;
  onBack: () => void;
}

export interface CommentTarget {
  id: string;
  key: string;
  header: string;
}
