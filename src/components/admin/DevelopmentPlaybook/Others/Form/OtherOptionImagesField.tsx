"use client";

import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { cn } from "@/src/lib/utils";
import { ImagePlus, X } from "lucide-react";
import { DragEvent, useEffect, useRef, useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import { toast } from "react-toastify";
import { MAX_OPTION_IMAGES, OtherOptionFormType } from "../Schema";
import { imageFilesOf, readOptionImages } from "../utils/otherOptionImages";

/**
 * Several pictures per option: pick files, drag & drop, or paste
 * (Ctrl+V after a snip) anywhere while the form is open.
 */
export default function OtherOptionImagesField() {
  const { control } = useFormContext<OtherOptionFormType>();
  const { field, fieldState } = useController({ control, name: "images" });
  const images = field.value ?? [];
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [preview, setPreview] = useState<number>();

  // Latest value for the window paste listener.
  const latest = useRef({ images, onChange: field.onChange });
  useEffect(() => {
    latest.current = { images, onChange: field.onChange };
  });

  const add = async (files: File[]) => {
    if (!files.length) return;
    const room = MAX_OPTION_IMAGES - latest.current.images.length;
    if (room <= 0) {
      toast.error(`At most ${MAX_OPTION_IMAGES} pictures`);
      return;
    }
    const { images: read, errors } = await readOptionImages(files.slice(0, room));
    errors.forEach((e) => toast.error(e));
    if (files.length > room) toast.info(`Only ${room} more picture(s) fit`);
    if (read.length) latest.current.onChange([...latest.current.images, ...read]);
  };
  const addRef = useRef(add);
  useEffect(() => {
    addRef.current = add;
  });

  // Paste anywhere in the dialog (snip tool → clipboard → Ctrl+V),
  // except into text inputs that are pasting text.
  useEffect(() => {
    const onPaste = (e: globalThis.ClipboardEvent) => {
      const files = imageFilesOf(e.clipboardData?.items);
      if (!files.length) return;
      e.preventDefault();
      addRef.current(files);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const remove = (i: number) => field.onChange(images.filter((_, j) => j !== i));

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Add pictures: click, drop or paste"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        onDragOver={(e: DragEvent) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e: DragEvent) => {
          e.preventDefault();
          setOver(false);
          add(imageFilesOf(e.dataTransfer.files));
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-light-dark bg-light px-3 py-4 text-center text-xs text-secondary-gary hover:border-primary",
          over && "border-primary bg-primary/5"
        )}
      >
        <ImagePlus className="size-5 text-primary" />
        <span>
          <b className="text-secondary">Click</b>, drop pictures here, or paste with{" "}
          <kbd className="rounded border bg-white px-1">Ctrl</kbd>+<kbd className="rounded border bg-white px-1">V</kbd>
        </span>
        <span>
          {images.length}/{MAX_OPTION_IMAGES} · images up to 5 MB
        </span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          add(imageFilesOf(e.target.files));
          e.target.value = "";
        }}
      />

      {images.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {images.map((src, i) => (
            <li key={i} className="group relative size-16 overflow-hidden rounded border border-light-dark">
              <button type="button" onClick={() => setPreview(i)} aria-label={`View picture ${i + 1}`} className="size-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Picture ${i + 1}`} className="size-full object-cover" />
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Remove picture ${i + 1}`}
                className="absolute top-0.5 right-0.5 rounded-full bg-white/90 p-0.5 text-red-600 shadow"
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {fieldState.error && <p className="mt-1 text-xs text-red-500">{fieldState.error.message}</p>}

      <ImagePreviewModal
        open={preview !== undefined}
        images={images.map((url, i) => ({ id: String(i), url }))}
        initialIndex={preview ?? 0}
        title="Pictures"
        alt="Picture"
        size="large"
        onClose={() => setPreview(undefined)}
        onRemove={(i) => {
          remove(i);
          if (images.length <= 1) setPreview(undefined);
        }}
      />
    </div>
  );
}
