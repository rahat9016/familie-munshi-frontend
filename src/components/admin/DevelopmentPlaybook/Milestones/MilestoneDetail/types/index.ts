import { MilestoneKey } from "@/src/types/playbook";
import { MilestoneFormType } from "../Schema";

export interface MilestoneFormProps {
  onSubmit: (data: MilestoneFormType) => void;
  onReset: () => void;
  isPending?: boolean;
}

export interface MilestoneDateFieldProps {
  milestone: MilestoneKey;
  /** Next milestone in the list — its date moves when the duration changes. */
  next?: MilestoneKey;
  /** Small line under the label, e.g. the playbook date a style changed. */
  note?: string;
}
