import { IInspection } from "@/src/types/styleWorkspace";
import { InspectionFormType } from "../Schema";

export interface InspectionFormProps {
  onSubmit: (data: InspectionFormType) => void;
  onCancel: () => void;
  poOptions: string[];
  colorwayOptions: string[];
  isEdit?: boolean;
}

export interface InspectionFormModalProps extends InspectionFormProps {
  isOpen: boolean;
}

export interface InspectionFormState {
  open: boolean;
  item?: IInspection;
}

export interface InspectionCommentTarget {
  id: string;
  key: string;
  header: string;
}
