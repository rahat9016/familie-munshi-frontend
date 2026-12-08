"use client";

import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { getImages } from "@/src/utils/imageStore";
import { ImageIcon } from "lucide-react";
import { useState } from "react";
import { IMaterial } from "../types";

/** Larger list thumbnail; click opens every image of the material full size. */
export default function MaterialImageCell({ material }: { material: IMaterial }) {
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState<Record<string, string>>({});
  const images = material.images ?? [];

  if (!material.image) {
    return (
      <span data-cell-image className="mx-auto flex size-20 items-center justify-center rounded-md border border-light-dark bg-light">
        <ImageIcon className="size-6 text-secondary-gary/60" />
      </span>
    );
  }

  const openPreview = async () => {
    setOpen(true);
    // Thumbnails show at once; full-size copies swap in from IndexedDB.
    setFull(await getImages(images.map((i) => i.id)));
  };

  return (
    <>
      <button
        data-cell-image
        type="button"
        onClick={() => void openPreview()}
        title="Click to enlarge"
        className="mx-auto block size-20 overflow-hidden rounded-md border border-light-dark bg-white hover:ring-2 hover:ring-primary/40"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={material.image} alt={material.material} className="size-full object-cover" />
      </button>
      <ImagePreviewModal
        open={open}
        size="large"
        title={`${material.code} · ${material.material}`}
        alt={material.material}
        images={
          images.length
            ? images.map((i) => ({ id: i.id, url: full[i.id] ?? i.thumbnail }))
            : [{ id: "primary", url: material.image }]
        }
        onClose={() => setOpen(false)}
      />
    </>
  );
}
