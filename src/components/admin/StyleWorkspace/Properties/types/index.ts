import { PropertiesPatch } from "../../hooks/useStyleProperties";
import { IStyleProperties } from "@/src/types/styleProperties";
import { ReactNode } from "react";

/** One label + box of the property sheet. */
export interface PropertyRow {
  /** Also the key of the box's comment. */
  key: string;
  label: string;
  cell: ReactNode;
}

export interface PropertySectionProps {
  articleId: string;
  p: IStyleProperties;
  locked: boolean;
  change: (patch: PropertiesPatch) => void;
}

export interface OptionCellProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Why the box can't be changed right now (tooltip). */
  hint?: string;
  clearable?: boolean;
}
