"use client";

import { Printer, X } from "lucide-react";
import { useEffect } from "react";

/** The PDF over the page, with Print and X in the top right corner. */
export default function PdfPreview({ url, onPrint, onClose }: { url: string; onPrint: () => void; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div role="dialog" aria-label="PDF" className="fixed inset-0 z-100 flex flex-col bg-black/80">
      <div className="flex h-14 shrink-0 items-center justify-end gap-2 px-4">
        <button type="button" title="Print" aria-label="Print PDF" onClick={onPrint} className="flex size-10 items-center justify-center rounded-lg bg-white text-secondary hover:text-primary">
          <Printer className="size-5" />
        </button>
        <button type="button" title="Close" aria-label="Close PDF" onClick={onClose} className="flex size-10 items-center justify-center rounded-lg bg-white text-secondary hover:text-rose-600">
          <X className="size-5" />
        </button>
      </div>
      <iframe src={`${url}#toolbar=0`} title="Style PDF" className="min-h-0 flex-1 bg-white" />
    </div>
  );
}
