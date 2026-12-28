import { MilestoneFormType } from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/Schema";
import { ITimeSchedule, MilestoneDates } from "@/src/types/playbook";
import { IClassificationPick, IStyleImageSet, IStyleProperties } from "@/src/types/styleProperties";
import { ReactNode } from "react";
import { PropertiesPatch } from "../../hooks/useStyleProperties";
import { PickGroup } from "../utils/classificationPicks";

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

export interface StyleScheduleModalProps {
  articleId: string;
  schedule: ITimeSchedule;
  /** Dates already changed for this style. */
  overrides: Partial<MilestoneDates>;
  readOnly: boolean;
  /** Approved dates are locked until "Approve" is clicked again. */
  approved: boolean;
  onSave: (overrides: Partial<MilestoneDates>) => void;
  /** Approving also keeps the dates shown, so what was approved is what is saved. */
  onApprove: (approved: boolean, overrides?: Partial<MilestoneDates>) => void;
  onClose: () => void;
}

export interface StyleScheduleFormProps {
  schedule: ITimeSchedule;
  readOnly: boolean;
  /** Approve is shown (the style page only; the page itself is not locked). */
  canApprove?: boolean;
  approved?: boolean;
  onSubmit: (data: MilestoneFormType) => void;
  onApprove?: () => void;
  onCancel: () => void;
}

export interface TimeScheduleCellProps {
  value: string;
  /** Dates approved in the popup: shown as a green mark. */
  approved?: boolean;
  options: string[];
  /** Transfer is on: another schedule can be picked. */
  canPick: boolean;
  hint?: string;
  /** Milestones whose date differs from the playbook for this style. */
  changedCount: number;
  onPick: (name: string) => void;
  onOpen: () => void;
}

export interface ImageSetCardProps {
  set: IStyleImageSet;
  colorways: string[];
  locked: boolean;
  onChange: (update: (set: IStyleImageSet) => IStyleImageSet) => void;
  /** 1-based place of the box = its order on the website. */
  position: number;
  count: number;
  onPosition: (position: number) => void;
  /** The drag handle was picked up (true) or let go (false). */
  onDragHandle: (dragging: boolean) => void;
}

export interface ImageSetsProps extends Omit<PropertySectionProps, "articleId"> {
  colorways: string[];
  /** Shown beside the first image box (workflow buttons + property sheet). */
  aside: ReactNode;
}

/** Marketing Info box picked from the live category tree. */
export interface ClassificationPickCellProps {
  label: string;
  /** Choices by header (a pick of the row above); one group without header when `flat`. */
  groups: PickGroup[];
  flat?: boolean;
  value: IClassificationPick[];
  /** Current name of a pick, so a renamed category shows its new name. */
  nameOf: (pick: IClassificationPick) => string;
  locked: boolean;
  loading: boolean;
  /** Shown in the list when there is nothing to pick yet. */
  emptyHint: string;
  onChange: (value: IClassificationPick[]) => void;
}
