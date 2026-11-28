import { ErrorType } from "@/src/types/common/common";
import { IRole } from "@/src/types/role";
import { RoleDepartmentsFormType } from "../Schema";

export interface RoleDepartmentsProps {
  /** Role whose department access is edited; undefined = closed. */
  role?: IRole;
  onClose: () => void;
}

export interface DepartmentOption {
  id: string;
  name: string;
}

export interface RoleDepartmentsFormProps {
  onSubmit: (data: RoleDepartmentsFormType) => void;
  onCancel: () => void;
  departments: DepartmentOption[];
  isLoading?: boolean;
  error?: ErrorType | null;
  isPending?: boolean;
}

export interface RoleDepartmentsFormModalProps extends RoleDepartmentsFormProps {
  isOpen: boolean;
  roleName?: string;
}
