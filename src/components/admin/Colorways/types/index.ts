import { IColorway } from "@/src/types/colorway";
import { ICellComment } from "@/src/types/common/cellComment";
import { ErrorType } from "@/src/types/common/common";
import { IGalleryImage } from "@/src/utils/galleryImage";
import { ColorwayFormType } from "../Schema";

/** Edit mode only — image changes hit the API right away, not on submit. */
export interface ColorwayImagesFieldProps {
  images: IGalleryImage[];
  alt: string;
  isUploading?: boolean;
  onAdd: (files: File[]) => void | Promise<void>;
  onRemove: (index: number) => void;
  onSetPrimary: (index: number) => void;
}

export interface ColorwayFormProps {
  onSubmit: (data: ColorwayFormType) => void;
  onCancel: () => void;
  isEditMode?: boolean;
  error?: ErrorType | null;
  isPending?: boolean;
  /** Stored Color Standard, kept selectable when it isn't a known option. */
  currentStandard?: string | null;
  images?: ColorwayImagesFieldProps;
}

export interface ColorwayFormModalProps extends ColorwayFormProps {
  isOpen: boolean;
}

/** API colorway plus the grid's local cell comments. */
export type ColorwayGridRow = IColorway & {
  cellComments?: Record<string, ICellComment>;
};

/** Cell whose comment is being edited. */
export interface ColorwayCommentState {
  id: string;
  key: string;
  header: string;
}
