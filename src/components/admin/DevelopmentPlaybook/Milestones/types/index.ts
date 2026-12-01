import { ITimeSchedule } from "@/src/types/playbook";
import { TimeScheduleFormType } from "../Schema";

export interface TimeScheduleFormProps {
  onSubmit: (data: TimeScheduleFormType) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export interface TimeScheduleFormModalProps extends TimeScheduleFormProps {
  isOpen: boolean;
  isEdit?: boolean;
}

export interface TimeScheduleFormState {
  open: boolean;
  item?: ITimeSchedule;
}

export type TimeScheduleFilterField = "name" | "collectionType" | "totalDuration";

export type TimeScheduleFilters = Partial<Record<TimeScheduleFilterField, string[]>>;
