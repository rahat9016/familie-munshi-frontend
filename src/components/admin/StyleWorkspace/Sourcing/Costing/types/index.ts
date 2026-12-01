import { ISupplierQuote } from "@/src/types/styleWorkspace";
import { QuoteFormType } from "../Schema";

export interface QuoteFormProps {
  onSubmit: (data: QuoteFormType) => void;
  onCancel: () => void;
  srOptions: string[];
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
  quote: ISupplierQuote;
  onChange: (patch: Partial<ISupplierQuote>) => void;
  onBack: () => void;
}
