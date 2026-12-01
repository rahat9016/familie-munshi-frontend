"use client";

import { IImageDataSheet, IMAGE_LABELS } from "@/src/types/styleWorkspace";
import { ArrowLeft, ChevronLeft, ChevronRight, ImageOff, X } from "lucide-react";
import { useState } from "react";

/** Labeled images one by one; X removes from the sheet (stays on Properties). */
export default function ImageSheetViewer({
  sheet,
  onChange,
  onBack,
}: {
  sheet: IImageDataSheet;
  onChange: (images: IImageDataSheet["images"]) => void;
  onBack: () => void;
}) {
  const [index, setIndex] = useState(0);
  const i = Math.min(index, sheet.images.length - 1);
  const current = sheet.images[i];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back to image data sheets" className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary">
          <ArrowLeft className="size-4" />
        </button>
        <h2 className="text-lg font-semibold text-secondary">{sheet.name}</h2>
        <span className="text-sm text-secondary-gary">{sheet.images.length} labeled image(s)</span>
      </div>

      {!current ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-light-dark bg-white p-16 text-secondary-gary">
          <ImageOff className="size-8" /> All images were removed from this sheet.
        </div>
      ) : (
        <div className="rounded-lg border border-orange-300 bg-white">
          <div className="relative flex min-h-[26rem] items-center justify-center bg-light/40 p-4">
            <button type="button" aria-label="Previous image" disabled={i === 0} onClick={() => setIndex(i - 1)} className="absolute left-3 inline-flex size-9 items-center justify-center rounded-full bg-white shadow disabled:opacity-30">
              <ChevronLeft className="size-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.src} alt={current.label} className="max-h-[60vh] max-w-full object-contain" />
            <button type="button" aria-label="Next image" disabled={i >= sheet.images.length - 1} onClick={() => setIndex(i + 1)} className="absolute right-3 inline-flex size-9 items-center justify-center rounded-full bg-white shadow disabled:opacity-30">
              <ChevronRight className="size-5" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-light-dark px-4 py-2">
            <select
              aria-label="Image label"
              value={current.label}
              onChange={(e) => onChange(sheet.images.map((im, n) => (n === i ? { ...im, label: e.target.value } : im)))}
              className="h-8 rounded border border-light-dark bg-white px-2 text-sm"
            >
              {IMAGE_LABELS.map((l) => <option key={l}>{l}</option>)}
            </select>
            <span className="text-xs text-secondary-gary">{i + 1} / {sheet.images.length}</span>
            <button
              type="button"
              title="Remove from labeled images (stays on the Properties page)"
              onClick={() => onChange(sheet.images.filter((_, n) => n !== i))}
              className="inline-flex items-center gap-1 text-sm text-rose-500 hover:text-rose-700"
            >
              <X className="size-4" /> Remove
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto border-t border-light-dark p-3">
            {sheet.images.map((im, n) => (
              <button key={im.src + n} type="button" onClick={() => setIndex(n)} className={`size-16 shrink-0 overflow-hidden rounded border-2 ${n === i ? "border-primary" : "border-light-dark"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={im.src} alt={im.label} className="size-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
