import { ICellComment } from "@/src/types/common/cellComment";
import { IContractDraft, IContractPdf, ISalesContract, PoType } from "@/src/types/styleWorkspace";
import { ContractParties, DefaultTextKey, VariantBlock, VariantRow } from "../utils/salesContractData";

export interface EditableDefaultTextProps {
  label: string;
  value: string;
  /** Text saved with "Default"; null = none. */
  savedDefault: string | null;
  onCommit: (text: string) => void;
  onSetDefault: () => void;
  onCancelDefault: () => void;
}

export interface CurrencyPickerProps {
  value: string;
  onChange: (code: string) => void;
}

export interface ArticleVariantsProps {
  blocks: VariantBlock[];
  currency: string;
  unitPrice: number;
  /** Unsaved quantity edits per row key. */
  edits: Record<string, number>;
  onEdit: (key: string, qty: number) => void;
  onCurrency: (code: string) => void;
  onSave: () => void;
  onReset: () => void;
  /** Saved quantities differ from the calculated ones. */
  hasSaved: boolean;
  /** Cell comments per row key. */
  comments: Record<string, Record<string, ICellComment>>;
  /** Drag: `all` is the current row order; move `ids` next to `target`. */
  onMoveRows: (all: string[], ids: string[], target: string, after: boolean) => void;
  onEditComment: (rowKey: string, columnKey: string, header: string) => void;
  onResetComment: (rowKey: string, columnKey: string) => void;
}

/** A row of the Article variants grid. */
export interface VariantGridRow extends VariantRow {
  id: string;
  cellComments?: Record<string, ICellComment>;
}

export type ContractPdfAction = "ISSUED" | "APPROVED" | "DELETE";

export interface ContractPdfPanelProps {
  draft: IContractDraft | null;
  history: IContractPdf[];
  busy: boolean;
  mailSubject: string;
  onGenerate: () => void;
  onView: (item: IContractDraft) => void;
  onDraftAction: (action: ContractPdfAction) => void;
  onHistoryAction: (item: IContractPdf, action: ContractPdfAction) => void;
  onMove: (ids: string[], targetId: string, after: boolean) => void;
  onEditComment: (item: IContractPdf, key: string, header: string) => void;
  onResetComment: (item: IContractPdf, key: string) => void;
}

export interface ContractPdfRowActions {
  onView: (item: IContractPdf) => void;
  onAction: (item: IContractPdf, action: ContractPdfAction) => void;
}

export interface PoTypeModalProps {
  /** Contract being issued again; undefined = closed. */
  item?: IContractPdf;
  busy: boolean;
  onConfirm: (poType: PoType) => void;
  onClose: () => void;
}

export interface ContractDetailsProps {
  articleId: string;
  contract: ISalesContract;
  parties: ContractParties;
  /** Properties → Supplier has no factory of the Supplier list. */
  noFactory: boolean;
  defaults: Record<DefaultTextKey, string | null>;
  poOptions: string[];
  currency: string;
  onPatch: (patch: Partial<ISalesContract>) => void;
  onDefault: (key: DefaultTextKey, text: string | null) => void;
}
