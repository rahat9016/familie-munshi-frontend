import { SkuCreateFormType, SkuFormType } from "../Schema";

export interface SkuCreateFormProps {
  /** Active colorways of the style. */
  colorways: string[];
  sizes: string[];
  /** `cellKey`s that already have a SKU. */
  existing: string[];
  onSubmit: (data: SkuCreateFormType, andNew: boolean) => void;
  onCancel: () => void;
}

export interface SkuCreateModalProps extends SkuCreateFormProps {
  isOpen: boolean;
}

export interface SkuFormProps {
  articleId: string;
  colorways: string[];
  sizes: string[];
  onSubmit: (data: SkuFormType) => void;
  onCancel: () => void;
}

export interface SkuFormModalProps extends SkuFormProps {
  isOpen: boolean;
}
