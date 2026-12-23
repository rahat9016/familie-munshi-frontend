import { IInspection } from "@/src/types/styleWorkspace";
import { InspectionFormType } from "../Schema";

export interface InspectionFormProps {
  onSubmit: (data: InspectionFormType) => void;
  onCancel: () => void;
  poOptions: string[];
  colorwayOptions: string[];
  /** Supplier names to search and tick (Supplier tab). */
  supplierOptions: string[];
  /** All-styles page: pick the Article (style) the inspection belongs to. */
  styleOptions?: string[];
  isEdit?: boolean;
}

export interface InspectionFormModalProps extends InspectionFormProps {
  isOpen: boolean;
}

/** Grid row: an inspection plus the style it lives in (`id` is unique across styles). */
export interface InspectionRow extends IInspection {
  articleId: string;
  inspectionId: string;
}

export interface InspectionFormState {
  open: boolean;
  item?: InspectionRow;
}

export interface InspectionCommentTarget {
  id: string;
  key: string;
  header: string;
}
