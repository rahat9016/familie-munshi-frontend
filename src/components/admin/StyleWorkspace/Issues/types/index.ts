import { IIssue } from "@/src/types/styleWorkspace";
import { IssueFormType } from "../Schema";

export interface IssueFormProps {
  onSubmit: (data: IssueFormType, andNew: boolean) => void;
  onCancel: () => void;
  isEdit?: boolean;
}

export interface IssueFormModalProps extends IssueFormProps {
  isOpen: boolean;
}

export interface IssueFormState {
  open: boolean;
  item?: IIssue;
}
