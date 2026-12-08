import { IColoredMaterial } from "@/src/types/material";
import { ColoredMaterialFormType } from "../Schema";

/** Container props — the list lives on the material record. */
export interface ColoredMaterialsProps {
  items: IColoredMaterial[];
  onChange: (items: IColoredMaterial[]) => void;
}

export interface ColoredMaterialFormProps {
  onSubmit: (data: ColoredMaterialFormType) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export interface ColoredMaterialFormModalProps extends ColoredMaterialFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface ColoredMaterialFormState {
  open: boolean;
  item?: IColoredMaterial;
}
