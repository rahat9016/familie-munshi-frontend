import { ErrorType } from "@/src/types/common/common";
import { IDepartment } from "@/src/types/department";
import { DepartmentFormType } from "../Schema";

export interface DepartmentFormProps {
  onSubmit: (data: DepartmentFormType) => void;
  onCancel: () => void;
  isEditMode?: boolean;
  error?: ErrorType | null;
  isPending?: boolean;
}

export interface DepartmentFormModalProps extends DepartmentFormProps {
  isOpen: boolean;
}

/** Form modal state: open + optional row (row = edit, none = create). */
export interface DepartmentFormState {
  open: boolean;
  item?: IDepartment;
}

export interface DepartmentViewModalProps {
  /** Department to load via GET /departments/{id}; undefined = closed. */
  departmentId?: string;
  onClose: () => void;
}
