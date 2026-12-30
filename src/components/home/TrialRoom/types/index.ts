import { IProduct } from "@/src/types/ecommerce/product";
import type { BodyMeasurements } from "@/src/types/tryOn";
import type { HeightFormType } from "../Schema";
import type { MeasureState } from "../utils/bodySize";

export interface TrialRoomStageProps {
  /** Photo of the active product (a model wearing it); none = camera only. */
  garmentImageUrl?: string;
  garmentName?: string;
  /** User's height in cm; without it no size is measured. */
  heightCm?: number;
  /** Size picked for the active product from the measurement. */
  sizeLabel?: string;
  /** Locked girths, or null when measuring starts again. */
  onMeasured?: (m: BodyMeasurements | null) => void;
  onChangeHeight?: () => void;
}

export interface SizeMeasureBadgeProps {
  state: MeasureState;
  /** 0..1 while measuring. */
  progress: number;
  sizeLabel?: string;
  onRemeasure: () => void;
  onChangeHeight?: () => void;
}

export interface HeightFormProps {
  onSubmit: (values: HeightFormType) => void;
  /** Hide the form without saving (only when a height is already saved). */
  onCancel?: () => void;
}

/** Size picker state of one outfit card. */
export interface OutfitSize {
  options: string[];
  /** Size used for Add to Bag. */
  selected?: string;
  /** Auto-detected size, marked in the picker. */
  suggested?: string;
  /** Chart size of the body when this product does not offer it (then `suggested` is the closest). */
  bodySize?: string;
}

export interface TrialRoomOutfitListProps {
  products: IProduct[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onRemove: (product: IProduct) => void;
  onAddToBag: (product: IProduct) => void;
  sizes: Record<string, OutfitSize>;
  onSizeChange: (productId: string, size: string) => void;
}

export interface PhotoTryOnModalProps {
  /** Snapshot taken when the button was pressed; undefined = closed. */
  person?: Blob;
  /** Object URL of `person` for the preview (owned and revoked by the stage). */
  personUrl?: string;
  garmentImageUrl?: string;
  garmentName?: string;
  onClose: () => void;
}
