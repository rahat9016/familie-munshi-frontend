export type PreviewSize = "default" | "roomy" | "wide" | "large" | "fit";

export interface PreviewImage {
  id: string;
  url: string;
  /** Caption, e.g. the fault shown in the picture. */
  name?: string;
}

export interface ImagePreviewModalProps {
  open: boolean;
  images: PreviewImage[];
  /** Image shown first each time the modal opens. */
  initialIndex?: number;
  title?: string;
  /** Alt text stem — the index is appended per image. */
  alt?: string;
  /**
   * "large" fills most of the screen (document images); "roomy" is the
   * default popup 5 cm wider and 3 cm taller (POM pictures); "wide" takes
   * about 3/4 of the screen; "fit" is "wide" 6 cm taller with the popup as
   * narrow as the picture, so no empty sides (style pictures on Properties).
   */
  size?: PreviewSize;
  onClose: () => void;
  /** Makes the caption editable (e.g. naming the fault in each photo). */
  onRename?: (index: number, name: string) => void;
  /** Adds a remove button for the current image. */
  onRemove?: (index: number) => void;
}
