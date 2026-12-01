import { IDataSheetRef, ISample, ISupplierRequest } from "@/src/types/styleWorkspace";
import { SupplierRequestFormType } from "../Schema";

export interface SupplierRequestFormProps {
  articleId: string;
  onSubmit: (data: SupplierRequestFormType, mode: "save" | "new" | "go") => void;
  onCancel: () => void;
}

export interface SupplierRequestModalProps extends SupplierRequestFormProps {
  isOpen: boolean;
}

export interface SupplierRequestDetailProps {
  articleId: string;
  sr: ISupplierRequest;
  samples: ISample[];
  dataSheets: IDataSheetRef[];
  onChange: (patch: Partial<ISupplierRequest>) => void;
  onBack: () => void;
}
