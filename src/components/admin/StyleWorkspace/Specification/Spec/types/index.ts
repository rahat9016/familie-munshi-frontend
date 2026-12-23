import { ISpecItem, SpecType } from "@/src/types/styleWorkspace";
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

/** A spec item shown in the grid, with the section it belongs to. */
export type SpecRow = ISpecItem & { sectionId: string };

export interface CommentTarget {
  id: string;
  key: string;
  header: string;
}
