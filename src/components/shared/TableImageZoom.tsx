"use client";

import { useEffect, useState } from "react";
import ImagePreviewModal from "./ImagePreviewModal/ImagePreviewModal";
import { PreviewImage } from "./ImagePreviewModal/types";

/**
 * Images already inside something clickable keep their own behaviour
 * (upload cells, links, custom previews). Add `data-no-zoom` to opt out.
 */
const INTERACTIVE = "a, button, label, [role='button'], [data-no-zoom]";

/** A plain image inside a table cell that should zoom on click. */
const zoomable = (target: EventTarget | null) => {
  if (!(target instanceof HTMLImageElement)) return null;
  const cell = target.closest("td");
  if (!cell || target.closest(INTERACTIVE)) return null;
  // Tiny images are icons (file type, status) — not photos worth zooming.
  const { width, height } = target.getBoundingClientRect();
  if (width < 28 && height < 28) return null;
  return { img: target, cell };
};

const srcOf = (img: HTMLImageElement) => img.currentSrc || img.src;

/**
 * Click-to-zoom for every image in every admin table: the cursor turns into
 * a magnifier, a click opens the large viewer (with its own zoom). Several
 * images in one cell open as a gallery. Mounted once in the admin layout.
 */
export default function TableImageZoom() {
  const [preview, setPreview] = useState<{ images: PreviewImage[]; index: number; alt: string }>();

  useEffect(() => {
    let hovered: HTMLImageElement | null = null;

    const onOver = (e: MouseEvent) => {
      const hit = zoomable(e.target);
      if (hovered && hovered !== hit?.img) hovered.style.cursor = "";
      hovered = hit?.img ?? null;
      if (hovered) hovered.style.cursor = "zoom-in";
    };

    const onClick = (e: MouseEvent) => {
      const hit = zoomable(e.target);
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();
      const siblings = Array.from(hit.cell.querySelectorAll("img")).filter((i) => !i.closest(INTERACTIVE));
      setPreview({
        images: siblings.map((img, i) => ({ id: `${i}-${srcOf(img)}`, url: srcOf(img) })),
        index: Math.max(0, siblings.indexOf(hit.img)),
        alt: hit.img.alt || "Image",
      });
    };

    document.addEventListener("mouseover", onOver);
    // Capture phase: the row's own click handler (e.g. "select row") must not also fire.
    document.addEventListener("click", onClick, true);
    return () => {
      if (hovered) hovered.style.cursor = "";
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <ImagePreviewModal
      key={preview ? `${preview.images[0]?.id}-${preview.index}` : "closed"}
      open={!!preview}
      images={preview?.images ?? []}
      initialIndex={preview?.index ?? 0}
      title={preview?.alt && preview.alt !== "Image" ? preview.alt : "Image Preview"}
      alt={preview?.alt}
      size="large"
      onClose={() => setPreview(undefined)}
    />
  );
}
