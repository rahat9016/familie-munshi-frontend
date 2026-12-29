import { ICellComment } from "@/src/types/common/cellComment";
import { IDataSheetRef, ISample, ISupplierRequest } from "@/src/types/styleWorkspace";
import { ArticleRouteParams } from "../../../utils/workspaceUtils";
import { SupplierRequestFormType } from "../Schema";

export interface SupplierRequestFormProps {
  articleId: string;
  /** Every factory of the Supplier tab, by name. */
  supplierOptions: string[];
  isEdit?: boolean;
  onSubmit: (data: SupplierRequestFormType, mode: "save" | "new" | "go") => void;
  onCancel: () => void;
}

export interface SupplierRequestFormModalProps extends SupplierRequestFormProps {
  isOpen: boolean;
}

export interface SupplierRequestFormState {
  open: boolean;
  item?: ISupplierRequest;
}

export interface SupplierRequestDetailProps {
  articleId: string;
  /** Season / department / category of the style's folder (Properties falls back to them). */
  route: ArticleRouteParams;
  sr: ISupplierRequest;
  samples: ISample[];
  dataSheets: IDataSheetRef[];
  onChange: (patch: Partial<ISupplierRequest>) => void;
  onBack: () => void;
}

export interface DataPackageProps {
  articleId: string;
  sr: ISupplierRequest;
  dataSheets: IDataSheetRef[];
  onChange: (patch: Partial<ISupplierRequest>) => void;
  onBack: () => void;
}

/** Cell whose comment modal is open: row id + column. */
export interface GridCommentTarget {
  id: string;
  key: string;
  header: string;
}

/** Rows of a grid that keeps its comments outside the row itself. */
export type WithComments<T> = T & { cellComments?: Record<string, ICellComment> };
