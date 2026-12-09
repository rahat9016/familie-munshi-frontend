import { Button } from "@/src/components/ui/button";
import { ArrowLeft, Download, FileText } from "lucide-react";
import Link from "next/link";
import {
  DOCUMENTS_ROUTE,
  fileSizeLabel,
  PERSONNEL_ROUTE,
} from "../utils/documentUtils";
import { DocumentViewerHeaderProps } from "./types";

/** File name, type / size and the Download button. */
export default function DocumentViewerHeader({
  found,
  onDownload,
}: DocumentViewerHeaderProps) {
  const doc = found?.document;
  const backHref =
    found?.section === "personnel" ? PERSONNEL_ROUTE : DOCUMENTS_ROUTE;
  const meta = [
    doc?.documentType,
    found?.section === "personnel" ? found.document.personName : undefined,
    doc?.file?.type,
    fileSizeLabel(doc?.file),
  ].filter(Boolean);

  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-light-dark bg-white px-3 py-2 sm:px-5">
      {/* A style's tab stays open behind this one, so it needs no link back. */}
      {found?.section !== "style" && (
        <>
          <Link
            href={backHref}
            title="Back to Documents"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-secondary-gary transition-colors hover:bg-light hover:text-secondary"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Documents</span>
          </Link>
          <span className="h-6 w-px shrink-0 bg-light-dark" />
        </>
      )}
      <FileText className="size-5 shrink-0 text-primary" />
      <div className="min-w-0 flex-1">
        <h1
          className="truncate text-sm font-semibold text-secondary sm:text-base"
          title={doc?.name}
        >
          {doc?.name ?? "Document"}
        </h1>
        {meta.length > 0 && (
          <p className="truncate text-xs text-secondary-gary">
            {meta.join(" · ")}
          </p>
        )}
      </div>
      {onDownload && (
        <Button
          type="button"
          onClick={onDownload}
          className="h-9 shrink-0 gap-2 bg-primary px-4 text-white hover:bg-primary/90"
        >
          <Download className="size-4" />
          <span className="hidden sm:inline">Download</span>
        </Button>
      )}
    </header>
  );
}
