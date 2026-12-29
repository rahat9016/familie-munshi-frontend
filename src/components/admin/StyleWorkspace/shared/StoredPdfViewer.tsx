"use client";

import { IGeneratedPdf } from "@/src/types/styleWorkspace";
import { ArrowLeft, Download, Loader2, Printer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { downloadPdf, loadPdfUrl } from "../utils/pdfUtils";

const BUTTON =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-light-dark bg-white px-3 text-sm font-medium text-secondary hover:border-primary/40 hover:text-primary disabled:opacity-50";

/**
 * A generated PDF over the whole page: Back on the left, Save and Print on
 * the right; the PDF itself scrolls. Escape also goes back.
 */
export default function StoredPdfViewer({
  pdf,
  backLabel,
  onBack,
}: {
  pdf: IGeneratedPdf;
  /** Where Back leads, e.g. "Supplier Requests". */
  backLabel: string;
  onBack: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [url, setUrl] = useState<string | null>();

  useEffect(() => {
    let alive = true;
    let made: string | null = null;
    void loadPdfUrl(pdf).then((u) => {
      made = u;
      if (alive) setUrl(u);
      else if (u) URL.revokeObjectURL(u);
    });
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [pdf]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onBack();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack]);

  const print = () => {
    const win = frame.current?.contentWindow;
    if (!win) return;
    win.focus();
    win.print();
  };

  return (
    <div role="dialog" aria-label={`PDF ${pdf.name}`} className="fixed inset-0 z-100 flex flex-col bg-secondary/90">
      <div className="flex h-14 shrink-0 items-center gap-3 bg-white px-4 shadow">
        <button type="button" onClick={onBack} title={`Back to ${backLabel}`} className={BUTTON}>
          <ArrowLeft className="size-4" /> Back
        </button>
        <p className="min-w-0 flex-1 truncate text-center text-sm font-semibold text-secondary">{pdf.name}</p>
        <button type="button" onClick={() => void downloadPdf(pdf)} disabled={!url} className={BUTTON}>
          <Download className="size-4" /> Save
        </button>
        <button type="button" onClick={print} disabled={!url} className={BUTTON}>
          <Printer className="size-4" /> Print
        </button>
      </div>
      {url === undefined ? (
        <div className="flex flex-1 items-center justify-center text-white">
          <Loader2 className="size-6 animate-spin" />
        </div>
      ) : url === null ? (
        <div className="flex flex-1 items-center justify-center text-sm text-white">
          This PDF is no longer stored in this browser — generate it again.
        </div>
      ) : (
        <iframe ref={frame} src={url} title={pdf.name} className="min-h-0 flex-1 bg-white" />
      )}
    </div>
  );
}
