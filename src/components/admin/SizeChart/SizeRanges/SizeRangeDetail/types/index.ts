import { DimensionType, IGradingRow, ISizeRange } from "@/src/types/sizeChart";

export interface DimensionFieldsProps {
  selection: ISizeRange["selection"];
  onPick: (dimension: DimensionType) => void;
}

export interface SizesOverviewProps {
  range: ISizeRange;
  onToggleCell: (key: string, on: boolean) => void;
  onToggleMany: (keys: string[], on: boolean) => void;
  onApprove: () => void;
}

export interface GradingTableProps {
  range: ISizeRange;
  onRowsChange: (rows: IGradingRow[]) => void;
}
