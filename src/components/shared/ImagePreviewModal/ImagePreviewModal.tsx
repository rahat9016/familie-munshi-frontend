"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { ChevronLeft, ChevronRight, ImageIcon, Trash2 } from "lucide-react";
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
  onRename,
  onRemove,
}: ImagePreviewModalProps) {
  const large = size === "large";
  const roomy = size === "roomy";
  const wide = size === "wide";
  const fit = size === "fit";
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
  const currentIndex = Math.min(index, Math.max(0, count - 1));
  const current = images[currentIndex];
  const hasCaptionRow = !!current && (!!onRename || !!onRemove || !!current.name);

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
    if (e.key === "ArrowLeft") goTo(currentIndex - 1);
    if (e.key === "ArrowRight") goTo(currentIndex + 1);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className={cn(
          "bg-white max-h-[95vh]",
          large
            ? "sm:max-w-[min(94vw,1600px)]"
            : fit
              ? "w-auto min-w-[min(28rem,calc(100%-2rem))] max-h-[95vh] sm:max-w-[95vw]"
            : wide
              ? "sm:max-w-[75vw]"
              : roomy
              ? "sm:max-w-[min(94vw,calc(64rem+5cm))]"
              : "sm:max-w-5xl"
        )}
        onKeyDown={onKeyDown}
      >
        <DialogHeader>
          <DialogTitle className="text-secondary text-lg font-semibold">
            {title}
          </DialogTitle>
          {/* "fit": no hint line, the picture gets the room (client review 27.12.2026). */}
          <DialogDescription className={cn("text-xs text-secondary-gary", fit && "sr-only")}>
            Click the image to zoom
            {count > 1 && " · use ← → to switch images"}
          </DialogDescription>
        </DialogHeader>

        {hasCaptionRow && (
          <div className="flex items-center gap-2">
            {onRename ? (
              <input
                key={current.id}
                defaultValue={current.name ?? ""}
                placeholder="Name this picture (e.g. the fault)"
                aria-label="Picture name"
                maxLength={80}
                onBlur={(e) => {
                  const next = e.target.value.trim();
                  if (next !== (current.name ?? "")) onRename(currentIndex, next);
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
                className="h-9 min-w-0 flex-1 rounded-md border border-light-dark px-3 text-sm text-secondary outline-none focus:border-primary"
              />
            ) : (
              <p className="flex-1 text-sm font-semibold text-secondary">{current.name}</p>
            )}
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(currentIndex)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-red-200 px-3 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 className="size-4" /> Remove
              </button>
            )}
          </div>
        )}

        <div
          className={cn(
            "relative flex items-center justify-center overflow-hidden rounded-md bg-light",
            large
              ? hasCaptionRow ? "h-[66vh]" : "h-[78vh]"
              : fit
                ? cn(
                    // "wide" + 3 cm above and below; the frame is as wide as the picture.
                    "mx-auto w-fit max-w-[calc(95vw-3rem)]",
                    // The rest of the popup (title, strip, padding, border) keeps clear of 95vh: no scrollbar.
                    hasCaptionRow
                      ? "h-[min(calc(75vh-14.25rem+6cm),calc(95vh-14.5rem))]"
                      : "h-[min(calc(75vh-11rem+6cm),calc(95vh-11.25rem))]"
                  )
              : wide
                ? hasCaptionRow ? "h-[calc(75vh-15.5rem)]" : "h-[calc(75vh-12.5rem)]"
                : roomy
                ? hasCaptionRow ? "h-[min(66vh,calc(52vh+3cm))]" : "h-[min(78vh,calc(60vh+3cm))]"
                : hasCaptionRow ? "h-[52vh]" : "h-[60vh]"
          )}
        >
          {current ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={current.id}
              src={current.url}
              alt={current.name || `${alt} ${currentIndex + 1}`}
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
                "select-none object-contain transition-transform duration-200",
                fit ? "h-full w-auto max-w-full" : "size-full",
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
                onClick={() => goTo(currentIndex - 1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => goTo(currentIndex + 1)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
              >
                <ChevronRight className="size-5" />
              </button>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">
                {currentIndex + 1} / {count}
              </span>
            </>
          )}
        </div>

        {count > 1 && (
          // In "fit" the strip must not widen the popup past the picture.
          <div className={cn("flex gap-2 overflow-x-auto pb-1", fit && "w-0 min-w-full")}>
            {images.map((image, i) => (
              <button
                key={image.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show image ${i + 1}`}
                className={cn(
                  "size-16 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition-colors",
                  i === currentIndex
                    ? "border-primary"
                    : "border-transparent opacity-70 hover:opacity-100"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={image.name || `${alt} ${i + 1}`}
                  title={image.name}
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
