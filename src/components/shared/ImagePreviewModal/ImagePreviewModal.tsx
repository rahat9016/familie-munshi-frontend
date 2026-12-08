"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import { KeyboardEvent, MouseEvent, useState } from "react";
import { ImagePreviewModalProps } from "./types";

const ZOOM_SCALE = 2.5;

/**
 * Full-size image viewer. Click the image to zoom in (the zoomed view follows
 * the cursor), click again to zoom out; arrows / thumbnails switch images.
 */
export default function ImagePreviewModal({
  open,
  images,
  initialIndex = 0,
  title = "Image Preview",
  alt = "Image",
  size = "default",
  onClose,
}: ImagePreviewModalProps) {
  const large = size === "large";
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  // Each open starts at `initialIndex`, unzoomed.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setIndex(initialIndex);
      setZoomed(false);
    }
  }

  const count = images.length;
  const current = images[Math.min(index, Math.max(0, count - 1))];

  const goTo = (next: number) => {
    if (count === 0) return;
    setIndex((next + count) % count);
    setZoomed(false);
  };

  // Measured on the (unscaled) frame — the image fills it, so percentages
  // map 1:1 onto the image's transform origin.
  const originFrom = (e: MouseEvent<HTMLElement>) => {
    const frame = e.currentTarget.parentElement ?? e.currentTarget;
    const rect = frame.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    return `${x}% ${y}%`;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") goTo(index - 1);
    if (e.key === "ArrowRight") goTo(index + 1);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className={cn(
          "bg-white max-h-[95vh]",
          large ? "sm:max-w-[min(94vw,1600px)]" : "sm:max-w-5xl"
        )}
        onKeyDown={onKeyDown}
      >
        <DialogHeader>
          <DialogTitle className="text-secondary text-lg font-semibold">
            {title}
          </DialogTitle>
          <DialogDescription className="text-xs text-secondary-gary">
            Click the image to zoom
            {count > 1 && " · use ← → to switch images"}
          </DialogDescription>
        </DialogHeader>

        <div
          className={cn(
            "relative flex items-center justify-center overflow-hidden rounded-md bg-light",
            large ? "h-[78vh]" : "h-[60vh]"
          )}
        >
          {current ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={current.id}
              src={current.url}
              alt={`${alt} ${index + 1}`}
              draggable={false}
              onClick={(e) => {
                setOrigin(originFrom(e));
                setZoomed((z) => !z);
              }}
              onMouseMove={(e) => zoomed && setOrigin(originFrom(e))}
              style={{
                transformOrigin: origin,
                transform: zoomed ? `scale(${ZOOM_SCALE})` : undefined,
              }}
              className={cn(
                "size-full select-none object-contain transition-transform duration-200",
                zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
              )}
            />
          ) : (
            <span className="flex flex-col items-center gap-2 text-sm text-secondary-gary">
              <ImageIcon className="size-6" />
              No images
            </span>
          )}

          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => goTo(index - 1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => goTo(index + 1)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
              >
                <ChevronRight className="size-5" />
              </button>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">
                {index + 1} / {count}
              </span>
            </>
          )}
        </div>

        {count > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.map((image, i) => (
              <button
                key={image.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show image ${i + 1}`}
                className={cn(
                  "size-16 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition-colors",
                  i === index
                    ? "border-primary"
                    : "border-transparent opacity-70 hover:opacity-100"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={`${alt} ${i + 1}`}
                  className="size-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
