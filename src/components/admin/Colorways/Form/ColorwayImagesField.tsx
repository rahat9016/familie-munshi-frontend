import ImageGalleryPanel from "@/src/components/admin/shared/ImageGalleryPanel";
import { cn } from "@/src/lib/utils";
import { ColorwayImagesFieldProps } from "../types";

/** Image gallery for the edit form — changes save immediately. */
export default function ColorwayImagesField({
  isUploading = false,
  ...galleryProps
}: ColorwayImagesFieldProps) {
  return (
    <div className="space-y-1.5">
      <div
        className={cn(isUploading && "pointer-events-none opacity-60")}
        aria-busy={isUploading}
      >
        <ImageGalleryPanel {...galleryProps} />
      </div>
      <p className="text-xs text-secondary-gary">
        First image is the cover. Image changes save right away.
      </p>
    </div>
  );
}
