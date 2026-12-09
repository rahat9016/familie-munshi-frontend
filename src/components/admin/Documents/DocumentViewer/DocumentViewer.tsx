"use client";

import { FileX, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DOCUMENTS_ROUTE, saveBlobAs } from "../utils/documentUtils";
import DocumentPreview from "./DocumentPreview";
import DocumentViewerHeader from "./DocumentViewerHeader";
import { DocumentViewMode, DocumentViewState } from "./types";
import { loadDocumentView } from "./utils/loadDocumentView";
import ViewerMessage from "./ViewerMessage";

/**
 * New-tab reader for a Company / Personnel / style document: PDFs open in the
 * browser's PDF viewer (no auto-download); Download is a separate button.
 */
export default function DocumentViewerPage({
  documentId,
  mode = "file",
}: {
  documentId: string;
  mode?: DocumentViewMode;
}) {
  const [view, setView] = useState<DocumentViewState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    let url: string | undefined;
    loadDocumentView(documentId, mode).then((loaded) => {
      if (cancelled) return;
      if (!loaded) {
        setView({ status: "not-found" });
        return;
      }
      const usesUrl = loaded.blob && ["pdf", "image", "video"].includes(loaded.kind);
      if (usesUrl && loaded.blob) url = URL.createObjectURL(loaded.blob);
      setView({ status: "ready", ...loaded, url });
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [documentId, mode]);

  // Tab title = file name.
  const title = view.status === "ready" ? view.found.document.name : undefined;
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  const ready = view.status === "ready" ? view : undefined;
  const blob = ready?.blob;
  const file = ready?.found.document.file;
  // In image mode the blob is the picture, not the file.
  const download = blob && file && mode === "file" ? () => saveBlobAs(blob, file.name) : undefined;

  return (
    <div className="flex h-dvh flex-col bg-[#525659]">
      <DocumentViewerHeader found={ready?.found} onDownload={download} />
      <div className="min-h-0 flex-1">
        {view.status === "loading" && (
          <ViewerMessage icon={Loader2} spin title="Opening document…" />
        )}
        {view.status === "not-found" && (
          <ViewerMessage icon={FileX} title="Document not found">
            <p className="text-sm text-secondary-gary">
              It may have been deleted, or it was added in another browser.
            </p>
            <Link
              href={DOCUMENTS_ROUTE}
              className="mt-2 text-sm font-medium text-primary hover:underline"
            >
              Go to Documents
            </Link>
          </ViewerMessage>
        )}
        {ready && (
          <DocumentPreview
            loaded={ready}
            url={ready.url}
            onDownload={() => download?.()}
          />
        )}
      </div>
    </div>
  );
}
