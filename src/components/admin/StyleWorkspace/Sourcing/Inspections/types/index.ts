import { InspectionFormType } from "../Schema";

export interface InspectionFormProps {
  onSubmit: (data: InspectionFormType) => void;
  onCancel: () => void;
  poOptions: string[];
}
