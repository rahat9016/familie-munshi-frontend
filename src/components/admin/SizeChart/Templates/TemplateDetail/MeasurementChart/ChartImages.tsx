"use client";

import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "react-toastify";
import { readImageFile } from "../../../utils/sizeChartUtils";
import { TemplatePatchProps } from "../types";

export function ImageSlot({
  label,
  src,
  onChange,
  large = false,
  readOnly = false,
  heightClass,
}: {
  label: string;
  src?: string;
  onChange: (value?: string) => void;
  large?: boolean;
  readOnly?: boolean;
  /** Overrides the default picture height. */
  heightClass?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [previewing, setPreviewing] = useState(false);

  const read = (file?: File) => {
    if (!file) return;
    setBusy(true);
    readImageFile(file, 1200)
      .then(onChange)
      .catch((e: Error) => toast.error(e.message))
      .finally(() => setBusy(false));
  };

  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-secondary-gary">
        {label}
        {src && !readOnly && (
          <span className="flex gap-1">
            <button
              type="button"
              title="Replace"
              onClick={() => inputRef.current?.click()}
              className="rounded p-1 hover:bg-light hover:text-primary"
            >
              <Upload className="size-3.5" />
            </button>
            <button
              type="button"
              title="Remove"
              onClick={() => onChange(undefined)}
              className="rounded p-1 hover:bg-light hover:text-rose-500"
            >
              <Trash2 className="size-3.5" />
            </button>
          </span>
        )}
      </figcaption>
      <button
        type="button"
        disabled={readOnly && !src}
        onClick={() => (src ? setPreviewing(true) : inputRef.current?.click())}
        title={src ? "Click to view full image" : undefined}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!readOnly) read(e.dataTransfer.files?.[0]);
        }}
        className={`flex items-center justify-center overflow-hidden rounded-lg border ${
          src
            ? "cursor-zoom-in border-light-dark bg-white"
            : "border-dashed border-light-dark bg-light/50 text-secondary-gary hover:border-primary/50 hover:text-primary"
        } ${heightClass ?? (large ? "h-64" : "h-64 sm:h-40")}`}
      >
        {busy ? (
          <Loader2 className="size-6 animate-spin" />
        ) : src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={label}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <span className="flex flex-col items-center gap-1 text-xs">
            <ImagePlus className="size-6" />
            {readOnly ? "No image" : "Upload or drop"}
          </span>
        )}
      </button>
      {src && (
        <ImagePreviewModal
          open={previewing}
          images={[{ id: label, url: src }]}
          title={label}
          alt={label}
          onClose={() => setPreviewing(false)}
        />
      )}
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
    </figure>
  );
}

/** Measurement sketch + additional image. */
export default function ChartImages({ template, onPatch }: TemplatePatchProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
      <ImageSlot
        large
        label="Image"
        src={template.image}
        onChange={(image) => onPatch({ image })}
      />
      <ImageSlot
        label="Additional Image"
        src={template.additionalImage}
        onChange={(additionalImage) => onPatch({ additionalImage })}
      />
    </div>
  );
}
