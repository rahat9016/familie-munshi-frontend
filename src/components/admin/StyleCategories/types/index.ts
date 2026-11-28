import { ErrorType } from "@/src/types/common/common";
import { IStyleCategory } from "@/src/types/styleCategory";
import { StyleCategoryFormType } from "../Schema";

export interface StyleCategoryFormProps {
  onSubmit: (data: StyleCategoryFormType) => void;
  onCancel: () => void;
  isEditMode?: boolean;
  error?: ErrorType | null;
  isPending?: boolean;
  /** Fixed department (from the route) — shown read-only. */
  departmentName?: string;
}

export interface StyleCategoryFormModalProps extends StyleCategoryFormProps {
  isOpen: boolean;
}

/** Form modal state: open + optional row (row = edit, none = create). */
export interface StyleCategoryFormState {
  open: boolean;
  item?: IStyleCategory;
}

export interface StyleCategoryViewModalProps {
  /** Category to load via GET /categories/{id}; undefined = closed. */
  categoryId?: string;
  /** Parent department name (from the page) — the API returns only its id. */
  departmentName?: string;
  onClose: () => void;
}
