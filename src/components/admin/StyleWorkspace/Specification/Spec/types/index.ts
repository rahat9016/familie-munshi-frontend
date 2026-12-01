import { SpecType } from "@/src/types/styleWorkspace";
import { SpecItemFormType, SpecSheetFormType } from "../Schema";

export interface SpecSheetFormProps {
  onSubmit: (data: SpecSheetFormType, mode: "save" | "new" | "go") => void;
  onCancel: () => void;
}

export interface SpecItemFormProps {
  specType: SpecType;
  onSubmit: (data: SpecItemFormType, andNew: boolean) => void;
  onCancel: () => void;
}
