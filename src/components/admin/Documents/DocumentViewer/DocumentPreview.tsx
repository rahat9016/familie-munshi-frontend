import { Button } from "@/src/components/ui/button";
import { Download, FileQuestion, FileWarning } from "lucide-react";
import Link from "next/link";
import {
  DOCUMENTS_ROUTE,
  PERSONNEL_ROUTE,
} from "../utils/documentUtils";
import { DocumentPreviewProps } from "./types";
import ViewerMessage from "./ViewerMessage";

/** Shows the file the way the browser can: PDF reader, image, video, text. */
export default function DocumentPreview({
  loaded,
  url,
  onDownload,
}: DocumentPreviewProps) {
  const { found, kind, blob, text } = loaded;
  const { document: doc, section } = found;

  if (!blob)
    return (
      <ViewerMessage icon={FileWarning} title="No file uploaded yet">
        <p className="text-sm text-secondary-gary">
          On the Documents page, open this row&apos;s menu → Edit and upload the
          file. It opens here afterwards.
        </p>
        <Link
          href={section === "personnel" ? PERSONNEL_ROUTE : DOCUMENTS_ROUTE}
          className="mt-2 text-sm font-medium text-primary hover:underline"
        >
          Go to Documents
        </Link>
      </ViewerMessage>
    );

  if (kind === "pdf" && url)
    return (
      <iframe
        src={url}
        title={doc.name}
        className="size-full border-0 bg-white"
      />
    );

  if (kind === "image" && url)
    return (
      <div className="flex size-full items-center justify-center overflow-auto p-4 sm:p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={doc.name}
          className="max-h-full max-w-full object-contain shadow-2xl"
        />
      </div>
    );

  if (kind === "video" && url)
    return (
      <div className="flex size-full items-center justify-center p-4 sm:p-8">
        <video
          src={url}
          controls
          autoPlay
          className="max-h-full max-w-full rounded-md bg-black shadow-2xl"
        />
      </div>
    );

  if (kind === "text")
    return (
      <div className="size-full overflow-auto p-4 sm:p-8">
        <pre className="mx-auto min-h-full max-w-5xl whitespace-pre-wrap wrap-break-word rounded-md bg-white p-6 font-mono text-sm text-secondary shadow-2xl">
          {text}
        </pre>
      </div>
    );

  return (
    <ViewerMessage
      icon={FileQuestion}
      title={`${doc.file?.type ?? "This"} files can't be shown in the browser`}
    >
      <p className="text-sm text-secondary-gary">
        Download the file to open it with its own program.
      </p>
      <Button
        type="button"
        onClick={onDownload}
        className="mt-2 h-10 gap-2 bg-primary px-5 text-white hover:bg-primary/90"
      >
        <Download className="size-4" /> Download {doc.file?.name}
      </Button>
    </ViewerMessage>
  );
}
