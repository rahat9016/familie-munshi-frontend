import { IMaterialSize } from "@/src/types/material";
import { MaterialSizeFormType } from "../Schema";

/** Container props — the list lives on the material record. */
export interface MaterialSizesProps {
  items: IMaterialSize[];
  onChange: (items: IMaterialSize[]) => void;
}

export interface MaterialSizeFormProps {
  onSubmit: (data: MaterialSizeFormType) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export interface MaterialSizeFormModalProps extends MaterialSizeFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface MaterialSizeFormState {
  open: boolean;
  item?: IMaterialSize;
}
