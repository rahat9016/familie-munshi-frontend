"use client";

import { cn } from "@/src/lib/utils";
import { ImagePlus } from "lucide-react";
import { DragEvent, useState } from "react";
import { OtherOptionImageCellProps } from "../types";
import { imageFilesOf } from "../utils/otherOptionImages";

/** First picture + "+N"; click = big view, drop pictures = add them. */
export default function OtherOptionImageCell({ option, onOpen, onAdd }: OtherOptionImageCellProps) {
  const images = option.images ?? [];
  const [over, setOver] = useState(false);

  const dropProps = {
    onDragOver: (e: DragEvent) => {
      if (!e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      e.stopPropagation();
      setOver(true);
    },
    onDragLeave: () => setOver(false),
    onDrop: (e: DragEvent) => {
      const files = imageFilesOf(e.dataTransfer.files);
      setOver(false);
      if (!files.length) return;
      e.preventDefault();
      e.stopPropagation();
      onAdd(files);
    },
  };

  const frame = cn(
    "relative mx-auto flex size-14 items-center justify-center overflow-hidden rounded-md border border-light-dark bg-light",
    over && "ring-2 ring-primary"
  );

  if (!images.length)
    return (
      <span {...dropProps} title="Drop pictures here or use Action → Edit" className={frame}>
        <ImagePlus className="size-5 text-secondary-gary/60" />
      </span>
    );

  return (
    <button
      type="button"
      {...dropProps}
      onClick={() => onOpen(0)}
      title="Click to enlarge"
      aria-label={`View pictures of ${option.name}`}
      className={cn(frame, "bg-white hover:ring-2 hover:ring-primary/40")}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[0]} alt={option.name} className="size-full object-cover" />
      {images.length > 1 && (
        <span className="absolute right-0.5 bottom-0.5 rounded bg-secondary/80 px-1 text-[10px] font-semibold text-white">
          +{images.length - 1}
        </span>
      )}
    </button>
  );
}
