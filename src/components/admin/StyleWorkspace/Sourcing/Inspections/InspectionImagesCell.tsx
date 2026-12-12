"use client";

import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { IInspectionImage } from "@/src/types/styleWorkspace";
import { prepareGalleryImages } from "@/src/utils/galleryImage";
import { getImages } from "@/src/utils/imageStore";
import { ImagePlus } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "react-toastify";

interface InspectionImagesCellProps {
  images: IInspectionImage[];
  label: string;
  onChange: (images: IInspectionImage[]) => void;
}

const stem = (file: File) => file.name.replace(/\.[^.]+$/, "").slice(0, 80);

/** Fault photos of one inspection: add many, click one to view large, zoom, rename. */
export default function InspectionImagesCell({ images, label, onChange }: InspectionImagesCellProps) {
  const inputId = useId();
  const [viewing, setViewing] = useState<number>();
  const [full, setFull] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const open = (index: number) => {
    setViewing(index);
    const missing = images.map((i) => i.id).filter((id) => id && !full[id]);
    if (missing.length) getImages(missing).then((loaded) => setFull((f) => ({ ...f, ...loaded })));
  };

  const add = async (files: File[]) => {
    const pictures = files.filter((f) => f.type.startsWith("image/"));
    if (!pictures.length) return;
    setBusy(true);
    try {
      const prepared = await prepareGalleryImages(pictures);
      onChange([...images, ...prepared.map((p, i) => ({ ...p, name: stem(pictures[i]) }))]);
    } catch {
      toast.error("Couldn't add the picture(s)");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-start gap-1.5">
      {images.map((image, index) => (
        <button
          key={image.id || index}
          type="button"
          onClick={() => open(index)}
          title={image.name || "View picture"}
          className="flex w-14 cursor-pointer flex-col items-center gap-0.5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.thumbnail}
            alt={image.name || `${label} ${index + 1}`}
            className="size-12 rounded border border-light-dark object-cover hover:border-primary"
          />
          {image.name && (
            <span className="w-full text-center text-[10px] leading-tight break-words text-secondary-gary">
              {image.name}
            </span>
          )}
        </button>
      ))}
      <label
        htmlFor={inputId}
        title="Add pictures"
        className="flex size-12 cursor-pointer items-center justify-center rounded border border-dashed border-light-dark text-secondary-gary hover:border-primary hover:text-primary"
      >
        <ImagePlus className={busy ? "size-4 animate-pulse" : "size-4"} />
        <span className="sr-only">Add pictures</span>
        <input
          id={inputId}
          type="file"
          accept="image/*"
          multiple
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            void add(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
      </label>

      <ImagePreviewModal
        open={viewing !== undefined}
        initialIndex={viewing ?? 0}
        size="large"
        title={label}
        alt={label}
        images={images.map((i, n) => ({ id: i.id || `img-${n}`, url: full[i.id] ?? i.thumbnail, name: i.name }))}
        onClose={() => setViewing(undefined)}
        onRename={(index, name) => onChange(images.map((img, i) => (i === index ? { ...img, name } : img)))}
        onRemove={(index) => {
          const next = images.filter((_, i) => i !== index);
          onChange(next);
          if (!next.length) setViewing(undefined);
        }}
      />
    </div>
  );
}
