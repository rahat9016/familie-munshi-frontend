"use client";

import ViewerMessage from "@/src/components/admin/Documents/DocumentViewer/ViewerMessage";
import ZoomableImage from "@/src/components/admin/Documents/DocumentViewer/ZoomableImage";
import {
  fileSizeLabel,
  loadFileBlob,
  previewKindOf,
} from "@/src/components/admin/Documents/utils/documentUtils";
import { Button } from "@/src/components/ui/button";
import { ArrowLeft, FileQuestion, FileText, FileWarning, FileX, Loader2, Printer } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useSupplierList } from "../../../hooks/useSupplierList";
import { SupplierDocumentViewerProps } from "../types";
import { renderPdfPages } from "../utils/pdfPages";
import { printFile } from "../utils/printFile";
import { supplierDocumentsTab } from "../utils/supplierDocumentFormData";

type Body =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; url?: string; text?: string; pages?: string[]; missing: boolean };

/**
 * Factory → Document → one file, read in the page (PDF, JPG, PNG, text).
 * No download here: Back on the left, Print on the right.
 */
export default function SupplierDocumentViewer({ supplierId, documentId }: SupplierDocumentViewerProps) {
  const supplier = useSupplierList().find((s) => s.id === supplierId);
  const doc = supplier?.documents.find((d) => d.id === documentId);
  const kind = previewKindOf(doc?.file);
  const [body, setBody] = useState<Body>({ status: "loading" });
  const [printing, setPrinting] = useState(false);

  const file = doc?.file;
  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    let url: string | undefined;
    loadFileBlob(documentId, file)
      .catch(() => null)
      .then(async (blob) => {
        if (cancelled) return;
        if (!blob) return setBody({ status: "ready", missing: true });
        if (kind === "text") return setBody({ status: "ready", text: await blob.text(), missing: false });
        if (kind === "pdf") {
          try {
            const pages = await renderPdfPages(blob);
            if (!cancelled) setBody({ status: "ready", pages, missing: false });
          } catch {
            if (!cancelled) setBody({ status: "error", message: "This PDF could not be read." });
          }
          return;
        }
        url = URL.createObjectURL(blob);
        setBody({ status: "ready", url, missing: false });
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
    // The body only changes with the document, not with a rename.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentId, !!file, kind]);

  const ready = body.status === "ready" && !body.missing ? body : undefined;
  const printable = !ready
    ? undefined
    : ready.pages
      ? { images: ready.pages }
      : kind === "image" && ready.url
        ? { images: [ready.url] }
        : kind === "text"
          ? { text: ready.text ?? "" }
          : undefined;
  const canPrint = !!printable;

  const print = async () => {
    if (!printable) return;
    setPrinting(true);
    try {
      await printFile(printable, doc?.file.name);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setPrinting(false);
    }
  };

  return (
    <div className="flex h-[calc(100dvh-11rem)] min-h-[28rem] flex-col overflow-hidden rounded-lg border border-light-dark bg-[#525659]">
      <header className="flex shrink-0 items-center gap-3 border-b border-light-dark bg-white px-3 py-2 sm:px-5">
        <Link
          href={supplierDocumentsTab(supplierId)}
          aria-label="Back to documents"
          title="Back to documents"
          className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark text-secondary-gary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <FileText className="size-5 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold text-secondary sm:text-base" title={doc?.file.name}>
            {doc?.file.name ?? "Document"}
          </h1>
          <p className="truncate text-xs text-secondary-gary">
            {[supplier?.name, doc?.file.type, fileSizeLabel(doc?.file)].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Button
          type="button"
          onClick={() => void print()}
          disabled={!canPrint || printing}
          title={canPrint ? "Print" : "This file can't be printed from the browser"}
          className="h-9 shrink-0 gap-2 bg-primary px-4 text-white hover:bg-primary/90"
        >
          {printing ? <Loader2 className="size-4 animate-spin" /> : <Printer className="size-4" />}
          <span className="hidden sm:inline">Print</span>
        </Button>
      </header>

      <div className="min-h-0 flex-1">
        {!doc ? (
          <ViewerMessage icon={FileX} title="Document not found">
            <p className="text-sm text-secondary-gary">It may have been deleted, or it was added in another browser.</p>
          </ViewerMessage>
        ) : body.status === "loading" ? (
          <ViewerMessage icon={Loader2} spin title="Opening document…" />
        ) : body.status === "error" ? (
          <ViewerMessage icon={FileWarning} title={body.message} />
        ) : body.missing ? (
          <ViewerMessage icon={FileWarning} title="The file body is missing">
            <p className="text-sm text-secondary-gary">Upload it again on the Document tab.</p>
          </ViewerMessage>
        ) : body.pages ? (
          // Pages drawn by pdf.js: no browser PDF toolbar, so no download here.
          <div className="size-full overflow-auto p-4 sm:p-8" onContextMenu={(e) => e.preventDefault()}>
            <div className="mx-auto flex max-w-4xl flex-col gap-4">
              {body.pages.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={src} alt={`${doc.file.name} page ${i + 1}`} draggable={false} className="w-full bg-white shadow-2xl" />
              ))}
            </div>
          </div>
        ) : kind === "image" && body.url ? (
          <ZoomableImage src={body.url} alt={doc.file.name} />
        ) : kind === "text" ? (
          <div className="size-full overflow-auto p-4 sm:p-8">
            <pre className="mx-auto min-h-full max-w-5xl rounded-md bg-white p-6 font-mono text-sm whitespace-pre-wrap text-secondary shadow-2xl">
              {body.text}
            </pre>
          </div>
        ) : (
          <ViewerMessage icon={FileQuestion} title={`${doc.file.type || "This"} files can't be shown in the browser`}>
            <p className="text-sm text-secondary-gary">Use Download in the document&apos;s ⋮ menu to open it with its own program.</p>
          </ViewerMessage>
        )}
      </div>
    </div>
  );
}
