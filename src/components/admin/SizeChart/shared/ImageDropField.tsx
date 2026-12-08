"use client";

import { cn } from "@/src/lib/utils";
import { ImagePlus, Loader2, X } from "lucide-react";
import { DragEvent, useRef, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { toast } from "react-toastify";
import { readImageFile } from "../utils/sizeChartUtils";

interface ImageDropFieldProps {
  name: string;
  hint?: string;
  className?: string;
  /** Longest edge kept, px. Bigger = sharper zoom, but more local storage. */
  maxSide?: number;
}

/** Click / drop an image → stored as a downscaled data URL. */
export default function ImageDropField({
  name,
  hint = "PNG, JPG or WEBP · up to 5 MB",
  className,
  maxSide,
}: ImageDropFieldProps) {
  const { control } = useFormContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isReading, setIsReading] = useState(false);
  const [isOver, setIsOver] = useState(false);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const read = (file?: File) => {
          if (!file) return;
          setIsReading(true);
          readImageFile(file, maxSide)
            .then(field.onChange)
            .catch((e: Error) => toast.error(e.message))
            .finally(() => setIsReading(false));
        };

        const onDrop = (e: DragEvent) => {
          e.preventDefault();
          setIsOver(false);
          read(e.dataTransfer.files?.[0]);
        };

        return field.value ? (
          <div
            className={cn(
              "relative flex h-36 items-center justify-center overflow-hidden rounded-lg border border-light-dark bg-light",
              className
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={field.value}
              alt="Selected"
              className="max-h-full max-w-full object-contain"
            />
            <button
              type="button"
              aria-label="Remove image"
              onClick={() => field.onChange("")}
              className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-white/90 text-rose-500 shadow hover:bg-white"
            >
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsOver(true);
            }}
            onDragLeave={() => setIsOver(false)}
            onDrop={onDrop}
            className={cn(
              "flex h-36 w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed text-sm transition-colors",
              isOver
                ? "border-primary bg-primary/5 text-primary"
                : "border-light-dark bg-light/50 text-secondary-gary hover:border-primary/50",
              className
            )}
          >
            {isReading ? (
              <Loader2 className="size-6 animate-spin" />
            ) : (
              <ImagePlus className="size-6" />
            )}
            <span className="font-medium text-secondary">
              Click or drop image
            </span>
            <span className="text-xs">{hint}</span>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                read(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </button>
        );
      }}
    />
  );
}
