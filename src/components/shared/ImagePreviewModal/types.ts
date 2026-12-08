export interface PreviewImage {
  id: string;
  url: string;
}

export interface ImagePreviewModalProps {
  open: boolean;
  images: PreviewImage[];
  /** Image shown first each time the modal opens. */
  initialIndex?: number;
  title?: string;
  /** Alt text stem — the index is appended per image. */
  alt?: string;
  /** "large" fills most of the screen (document images). */
  size?: "default" | "large";
  onClose: () => void;
}
