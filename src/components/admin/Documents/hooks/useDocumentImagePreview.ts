"use client";

import { IStoredFile } from "@/src/types/document";
import { useState } from "react";
import { loadFullImage } from "../utils/documentUtils";

interface PreviewState {
  open: boolean;
  id: string;
  title: string;
  url: string;
}

interface PreviewableDocument {
  id: string;
  name: string;
  image?: string;
  file?: IStoredFile;
}

/**
 * Image-cell popup state. Opens at once with the thumbnail, then swaps in
 * the full-size image from IndexedDB when it's there.
 */
export function useDocumentImagePreview() {
  const [preview, setPreview] = useState<PreviewState>({
    open: false,
    id: "",
    title: "",
    url: "",
  });

  const openPreview = (doc: PreviewableDocument) => {
    if (!doc.image) return;
    setPreview({ open: true, id: doc.id, title: doc.name, url: doc.image });
    void loadFullImage(doc.id, doc.file).then((url) => {
      if (url) setPreview((p) => (p.id === doc.id ? { ...p, url } : p));
    });
  };

  const closePreview = () => setPreview((p) => ({ ...p, open: false }));

  return {
    previewProps: {
      open: preview.open,
      title: preview.title,
      alt: preview.title,
      images: preview.url ? [{ id: preview.id, url: preview.url }] : [],
      onClose: closePreview,
    },
    openPreview,
  };
}
