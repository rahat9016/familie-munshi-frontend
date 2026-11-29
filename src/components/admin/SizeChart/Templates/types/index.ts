import { ISizeChartTemplate } from "@/src/types/sizeChart";
import { TemplateFormType } from "../Schema";

export interface TemplateFormProps {
  onSubmit: (data: TemplateFormType) => void;
  onCancel: () => void;
  rangeOptions: { label: string; value: string }[];
  isPending?: boolean;
}

export interface TemplateFormModalProps extends TemplateFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface TemplateFormState {
  open: boolean;
  item?: ISizeChartTemplate;
}

/** Row shape for the list: template + derived size-range fields. */
export interface TemplateRow extends ISizeChartTemplate {
  sizeRangeName: string;
  selectedSizes: string;
  defaultSize: string;
}
