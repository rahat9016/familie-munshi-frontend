"use client";

import type { jsPDF } from "jspdf";
import { FileText, Loader2, Printer } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { openPdf } from "../../utils/openPdf";
import PdfPreview from "./PdfPreview";

const BUTTON = "flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary hover:border-primary/40 hover:text-primary disabled:opacity-50";

/** PDF icon (shows the PDF on this page) and print icon (prints it directly). */
export default function PdfActions({ build, fileName }: { build: () => Promise<jsPDF>; fileName: string }) {
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState<string>();

  const show = async () => {
    setBusy(true);
    try {
      const pdf = await build();
      setUrl(URL.createObjectURL(pdf.output("blob")));
    } catch {
      toast.error("Couldn't create the PDF");
    }
    setBusy(false);
  };
  const print = async () => {
    setBusy(true);
    await openPdf(build, fileName, true);
    setBusy(false);
  };
  const close = () => {
    if (url) URL.revokeObjectURL(url);
    setUrl(undefined);
  };

  return (
    <div className="flex gap-1.5">
      <button type="button" title="Show as PDF" aria-label="Show as PDF" disabled={busy} onClick={() => void show()} className={BUTTON}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
      </button>
      <button type="button" title="Print" aria-label="Print" disabled={busy} onClick={() => void print()} className={BUTTON}>
        <Printer className="size-4" />
      </button>
      {url && <PdfPreview url={url} onPrint={() => void print()} onClose={close} />}
    </div>
  );
}
