"use client";

import { cn } from "@/src/lib/utils";
import { ImageIcon, ZoomIn } from "lucide-react";
import { useState } from "react";
import ImagePreviewModal from "./ImagePreviewModal";
import { PreviewSize } from "./types";

interface PreviewThumbProps {
  /** Image data URL / URL. No src → static placeholder, nothing to open. */
  src?: string;
  alt: string;
  /** Popup title; defaults to `alt`. */
  title?: string;
  /** Size of the thumbnail frame, e.g. "size-16". */
  className?: string;
  /** Popup size; "large" fills most of the screen, "roomy" is a bit bigger than default. */
  size?: PreviewSize;
}

/**
 * Table thumbnail that opens the full image (with click-to-zoom) in a
 * popup. Self-contained, so a columns file can drop it into any cell.
 */
export default function PreviewThumb({
  src,
  alt,
  title,
  className,
  size = "default",
}: PreviewThumbProps) {
  const [open, setOpen] = useState(false);
  const frame = cn(
    "relative inline-flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-light-dark bg-light",
    className
  );

  if (!src)
    return (
      <span data-cell-image className={frame}>
        <ImageIcon className="size-5 text-secondary-gary/60" />
      </span>
    );

  return (
    <>
      <button
        data-cell-image
        type="button"
        onClick={() => setOpen(true)}
        title="Click to view full image"
        aria-label={`View full image: ${alt}`}
        className={cn("group cursor-zoom-in", frame)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="size-full object-contain" />
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/30 group-hover:opacity-100">
          <ZoomIn className="size-5 text-white" />
        </span>
      </button>
      <ImagePreviewModal
        open={open}
        images={[{ id: "image", url: src }]}
        title={title ?? alt}
        alt={alt}
        size={size}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
