"use client";

import { cn } from "@/src/lib/utils";
import { Plus, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { CanvasAssetsPanelProps } from "./types";

const Thumb = ({
  src,
  label,
  onInsert,
  onRemove,
}: {
  src: string;
  label: string;
  onInsert: () => void;
  onRemove?: () => void;
}) => (
  <div className="group relative">
    <button
      type="button"
      draggable
      title={`${label} — click or drag onto the page`}
      onDragStart={(e) => e.dataTransfer.setData("text/canvas-image", src)}
      onClick={onInsert}
      className="block aspect-square w-full overflow-hidden rounded-md border border-light-dark bg-white hover:border-sky-500"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label} className="size-full object-contain" />
    </button>
    {onRemove && (
      <button
        type="button"
        aria-label="Remove upload"
        onClick={onRemove}
        className="absolute right-1 top-1 hidden size-5 items-center justify-center rounded-full bg-white/90 text-rose-500 shadow group-hover:flex"
      >
        <X className="size-3" />
      </button>
    )}
  </div>
);

/** Right panel when nothing is selected: Images (item + uploads) · Data. */
export default function CanvasAssetsPanel({
  itemImages,
  uploads,
  dataRows,
  onInsertImage,
  onInsertText,
  onUpload,
  onRemoveUpload,
}: CanvasAssetsPanelProps) {
  const [tab, setTab] = useState<"Images" | "Data">("Images");
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="text-xs">
      <div className="grid grid-cols-2 border-b border-light-dark">
        {(["Images", "Data"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "-mb-px border-b-2 py-2 font-semibold",
              tab === t ? "border-sky-600 text-sky-700" : "border-transparent text-secondary-gary"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Images" ? (
        <div className="space-y-4 p-3">
          <section>
            <h4 className="mb-2 flex justify-between font-bold text-secondary">
              Item Images <span className="font-normal text-secondary-gary">{itemImages.length}</span>
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {itemImages.map((img) => (
                <Thumb key={img.src} src={img.src} label={img.label} onInsert={() => onInsertImage(img.src)} />
              ))}
            </div>
          </section>
          <section>
            <h4 className="mb-2 flex items-center justify-between font-bold text-secondary">
              My Uploads <span className="font-normal text-secondary-gary">{uploads.length}</span>
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md border border-dashed border-light-dark text-secondary-gary hover:border-sky-500 hover:text-sky-700"
              >
                <Upload className="size-4" />
                Upload photo
              </button>
              {uploads.map((src, i) => (
                <Thumb
                  key={src.slice(-40) + i}
                  src={src}
                  label={`Upload ${i + 1}`}
                  onInsert={() => onInsertImage(src)}
                  onRemove={() => onRemoveUpload(src)}
                />
              ))}
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                onUpload(e.target.files);
                e.target.value = "";
              }}
            />
          </section>
        </div>
      ) : (
        <div className="p-3">
          <p className="mb-2 text-[11px] text-secondary-gary">Click a row to add it to the page as text.</p>
          {dataRows.map((r) => (
            <button
              key={r.label}
              type="button"
              onClick={() => onInsertText(`${r.label}: ${r.value}`)}
              className="flex w-full items-start justify-between gap-2 border-b border-light-dark/60 py-1.5 text-left hover:bg-light"
            >
              <span className="font-semibold text-secondary">{r.label}</span>
              <span className="flex items-center gap-1 text-right text-secondary-gary">
                {r.value || "—"} <Plus className="size-3 shrink-0" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
