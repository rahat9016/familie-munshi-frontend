"use client";

import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { IColorway } from "@/src/lib/redux/features/colorway/colorwayTypes";
import { getImages } from "@/src/utils/imageStore";
import { useState } from "react";

/** Big thumbnail (or colour swatch); click opens every image full size with zoom. */
export default function ColorwayImageCell({ colorway }: { colorway: IColorway }) {
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState<Record<string, string>>({});
  const images = colorway.images ?? [];

  if (!colorway.image) {
    return (
      <span
        title={colorway.colorHex || "No image"}
        className="mx-auto block size-24 rounded-md border border-light-dark"
        style={{ backgroundColor: colorway.colorHex || "#FFFFFF" }}
      />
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
        className="mx-auto block size-24 overflow-hidden rounded-md border border-light-dark bg-white hover:ring-2 hover:ring-primary/40"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={colorway.image} alt={colorway.name} className="size-full object-cover" />
      </button>
      <ImagePreviewModal
        open={open}
        size="large"
        title={`${colorway.colorway} · ${colorway.name}`}
        alt={colorway.name}
        images={
          images.length
            ? images.map((i) => ({ id: i.id, url: full[i.id] ?? i.thumbnail }))
            : [{ id: "primary", url: colorway.image }]
        }
        onClose={() => setOpen(false)}
      />
    </>
  );
}
