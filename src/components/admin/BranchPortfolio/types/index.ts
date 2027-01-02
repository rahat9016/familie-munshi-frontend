import { IBranchBox, LineSide, StockMoveReason } from "@/src/types/branchBox";
import { IBranchLine, IReceivedPo, IStowRow } from "@/src/types/branchPortfolio";
import { IShopOrder, IShopOrderLine } from "@/src/types/shopOrder";
import { ReactNode } from "react";
import { ReceivedPoFormType, ReceivedQtyFormType, TrackingFormType } from "../Schema";
import { LineOrder, ReturnRef } from "../utils/portfolioData";

export interface PortfolioCardProps {
  title: string;
  count?: string;
  countTone?: "green" | "red";
  /** Actual TA / Stow have round corners. */
  rounded?: boolean;
  className?: string;
  children: ReactNode;
  testId?: string;
}

export interface CellMenuItem {
  label: string;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
  hidden?: boolean;
}

export interface CellMenuProps {
  items: CellMenuItem[];
  label?: string;
  className?: string;
  /** Custom trigger (e.g. a Box's number); default ⋮. */
  children?: ReactNode;
}

/** What a Box offers: stock moves, or its contents. */
export type BoxAction = Exclude<StockMoveReason, "DELIVERY"> | "VIEW";

export interface LineActions {
  onAddColumn: (line: IBranchLine, side: LineSide) => void;
  onRefreshColumn: (line: IBranchLine, side: LineSide, column: number) => void;
  onDeleteColumn: (line: IBranchLine, side: LineSide, column: number) => void;
  onBoxAction: (box: IBranchBox, action: BoxAction) => void;
  onSearch: (line: IBranchLine) => void;
  onManage: (line: IBranchLine) => void;
  onDeleteLine: (line: IBranchLine) => void;
}

export interface LineGridProps extends LineActions {
  lines: IBranchLine[];
  /** The branch's Boxes. */
  boxes: IBranchBox[];
  onAddLine: () => void;
}

export interface LineBlockProps {
  line: IBranchLine;
  boxes: IBranchBox[];
  onAddColumn: (side: LineSide) => void;
  onRefreshColumn: (side: LineSide, column: number) => void;
  onDeleteColumn: (side: LineSide, column: number) => void;
  onBoxAction: (box: IBranchBox, action: BoxAction) => void;
  onSearch: () => void;
  onManage: () => void;
  onDelete: () => void;
}

export interface StoreChartProps {
  lines: IBranchLine[];
  chart: Record<string, LineOrder[]>;
  onOpen: (line: IBranchLine) => void;
}

export interface ActualTaProps {
  received: IReceivedPo[];
  onAdd: () => void;
  onEdit: (item: IReceivedPo) => void;
  onDelete: (item: IReceivedPo) => void;
}

export interface StowTabProps {
  rows: IStowRow[];
  onWorking: (row: IStowRow, working: boolean) => void;
  onDone: (row: IStowRow) => void;
  /** A returned order's number: its Reasons. */
  onOpen: (row: IStowRow) => void;
}

export interface StageRow {
  key: string;
  label: string;
  onOpen?: () => void;
  /** Cells between the order number and Done (pieces, Print, ⋮). */
  extra?: ReactNode;
  onDone?: () => void;
  doneLabel?: string;
  doneDisabled?: boolean;
  doneHint?: string;
  tone?: "none" | "green" | "red";
}

export interface StageListProps {
  rows: StageRow[];
  empty?: string;
  testId?: string;
}

export interface ReceivedPoFormProps {
  onSubmit: (data: ReceivedPoFormType) => void;
  onCancel: () => void;
}

export interface ReceivedPoFormModalProps extends ReceivedPoFormProps {
  isOpen: boolean;
}

export interface ReceivedQtyFormProps {
  onSubmit: (data: ReceivedQtyFormType) => void;
  onCancel: () => void;
}

export interface ReceivedQtyFormModalProps extends ReceivedQtyFormProps {
  item?: IReceivedPo;
}

export interface TrackingFormProps {
  onSubmit: (data: TrackingFormType) => void;
  onCancel: () => void;
}

export interface TrackingFormModalProps extends TrackingFormProps {
  order?: IShopOrder;
}

export interface BoxSearchModalProps {
  line?: IBranchLine;
  boxes: IBranchBox[];
  onAction: (box: IBranchBox, action: BoxAction) => void;
  onClose: () => void;
}

export interface StoreOrdersModalProps {
  line?: IBranchLine;
  orders: LineOrder[];
  /** True when the pieces were collected. */
  onCollect: (orderId: string, lineIndex: number, box: IBranchBox) => boolean;
  onClose: () => void;
}

export interface PackageAddressModalProps {
  order?: IShopOrder;
  onPrinted: (order: IShopOrder) => void;
  onClose: () => void;
}

export interface ReturnReasonModalProps {
  target?: ReturnRef;
  onClose: () => void;
}

export interface OrderItemCardProps {
  orderNumber: string;
  /** Box code; empty = not collected yet. */
  box: string;
  line: IShopOrderLine;
  pieces: number;
  /** E.g. the Store's Done. */
  action?: ReactNode;
}

export interface OrderItemsModalProps {
  order?: IShopOrder;
  onClose: () => void;
}

export interface OutboundProps {
  orders: IShopOrder[];
  onDone: (order: IShopOrder) => void;
  onPrint: (order: IShopOrder) => void;
  onTracking: (order: IShopOrder) => void;
  /** An order number in Package … Money: Location & Product details. */
  onItems: (order: IShopOrder) => void;
  onReasons: (target: ReturnRef) => void;
  onReturnDone: (target: ReturnRef) => void;
  onPayBackDone: (target: ReturnRef) => void;
  onPayBackRemove: (target: ReturnRef) => void;
}
