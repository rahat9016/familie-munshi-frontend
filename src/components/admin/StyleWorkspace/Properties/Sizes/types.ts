import { ISize } from "@/src/types/sizeChart";
import { SizeOptions } from "../utils/styleSizes";

export interface SizeModalProps {
  options: SizeOptions;
  master: ISize[];
  initial: string[];
  locked: boolean;
  onSave: (sizes: string[]) => void;
  onClose: () => void;
}
