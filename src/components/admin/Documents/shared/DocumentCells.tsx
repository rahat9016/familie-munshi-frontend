import { IStoredFile } from "@/src/types/document";
import { FileText } from "lucide-react";
import Thumb from "../../SizeChart/shared/Thumb";
import { fileSizeLabel } from "../utils/documentUtils";

/** Clickable name — downloads the stored file. */
export function DocumentLinkCell({
  label,
  onClick,
}: {
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className="max-w-64 truncate text-left text-sm text-primary hover:underline"
    >
      {label}
    </button>
  );
}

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
      title={file.name}
      className="flex max-w-64 items-center gap-2 text-left text-sm text-primary hover:underline"
    >
      <FileText className="size-4 shrink-0" />
      <span className="truncate">{file.name}</span>
      <span className="shrink-0 rounded bg-light px-1.5 py-0.5 text-[10px] font-semibold text-secondary no-underline">
        {file.type}
        {size && ` · ${size}`}
      </span>
    </button>
  );
}

export function DocumentImageCell({ src, alt }: { src?: string; alt: string }) {
  return <Thumb src={src} alt={alt} className="size-12" />;
}
