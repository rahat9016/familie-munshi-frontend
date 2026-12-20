import { IStoredFile } from "@/src/types/document";
import { Download, ExternalLink, ImageIcon, ZoomIn } from "lucide-react";
import Link from "next/link";
import { fileSizeLabel } from "../utils/documentUtils";

/**
 * Document name — a real link to the reader. `newTab` keeps the page
 * behind it open (style documents); otherwise it opens in this tab.
 */
export function DocumentLinkCell({
  label,
  href,
  newTab = true,
}: {
  label: string;
  href: string;
  newTab?: boolean;
}) {
  const className =
    "group inline-flex max-w-72 items-start gap-1.5 text-left text-sm text-primary hover:underline";
  if (!newTab)
    return (
      <Link href={href} title={`Open "${label}"`} className={className}>
        <span className="wrap-break-word whitespace-normal">{label}</span>
      </Link>
    );
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={`Open "${label}" in a new tab`}
      className={className}
    >
      <span className="wrap-break-word whitespace-normal">{label}</span>
      <ExternalLink className="mt-0.5 size-3.5 shrink-0 opacity-60 transition-opacity group-hover:opacity-100" />
    </a>
  );
}

/** Clickable file chip — the only place that downloads the file. */
export function DocumentFileCell({
  file,
  onClick,
}: {
  file?: IStoredFile;
  onClick?: () => void;
}) {
  if (!file) return <span className="text-sm text-secondary-gary">—</span>;
  const size = fileSizeLabel(file);
  return (
    <button
      type="button"
      onClick={onClick}
      title={`Download "${file.name}"`}
      className="group flex max-w-60 flex-col items-start gap-1 text-left text-sm text-primary"
    >
      <span className="flex items-start gap-2 group-hover:underline">
        <Download className="mt-0.5 size-4 shrink-0" />
        <span className="wrap-break-word whitespace-normal">{file.name}</span>
      </span>
      <span className="ml-6 rounded bg-light px-1.5 py-0.5 text-[10px] font-semibold text-secondary">
        {file.type}
        {size && ` · ${size}`}
      </span>
    </button>
  );
}

/** Big thumbnail; click → large popup. */
export function DocumentImageCell({
  src,
  alt,
  onClick,
}: {
  src?: string;
  alt: string;
  onClick?: () => void;
}) {
  const frame =
    "relative inline-flex h-28 w-36 shrink-0 items-center justify-center overflow-hidden rounded-md border border-light-dark bg-light";

  if (!src)
    return (
      <span data-cell-image className={frame}>
        <ImageIcon className="size-8 text-secondary-gary/50" />
      </span>
    );

  return (
    <button
      data-cell-image
      type="button"
      onClick={onClick}
      title="Click to view full image"
      aria-label={`View image of ${alt}`}
      className={`group cursor-zoom-in ${frame}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="size-full object-contain" />
      <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/30 group-hover:opacity-100">
        <ZoomIn className="size-7 text-white" />
      </span>
    </button>
  );
}

/** Long text wraps onto as many lines as it needs. */
export function DocumentTextCell({ value }: { value?: string }) {
  return (
    <span className="block min-w-48 max-w-96 whitespace-pre-line wrap-break-word text-sm text-secondary-gary">
      {value || "—"}
    </span>
  );
}
