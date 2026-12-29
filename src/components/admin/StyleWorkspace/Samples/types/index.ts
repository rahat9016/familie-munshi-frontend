import { ISample } from "@/src/types/styleWorkspace";
import { SampleFormType, StyleReviewFormType } from "../Schema";

export interface SampleFormProps {
  onSubmit: (data: SampleFormType, andNew: boolean) => void;
  onCancel: () => void;
  isPending?: boolean;
  isEdit?: boolean;
  articleId: string;
  /** Active colorways of the style. */
  colorwayOptions: string[];
  /** Sizes of the style (Properties). */
  sizeOptions: string[];
  /** Every factory of the Supplier tab, by name. */
  supplierOptions: string[];
}

export interface SampleFormModalProps extends SampleFormProps {
  isOpen: boolean;
}

export interface SampleFormState {
  open: boolean;
  item?: ISample;
}

export interface StyleReviewFormProps {
  onSubmit: (data: StyleReviewFormType, mode: "save" | "new" | "go") => void;
  onCancel: () => void;
}

export interface StyleReviewFormModalProps extends StyleReviewFormProps {
  sample?: ISample;
}
