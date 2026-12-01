"use client";

import { DocumentFileCell, DocumentImageCell } from "@/src/components/admin/Documents/shared/DocumentCells";
import {
  deleteFileBody,
  DOCUMENT_ACCEPT,
  downloadFileBody,
  isImageFile,
  MAX_FILE_BYTES,
  saveFileBody,
  toThumbnail,
} from "@/src/components/admin/Documents/utils/documentUtils";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { IStyleDocument, STYLE_DOCUMENT_TYPES } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { ChevronDown, Download, Loader2, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "react-toastify";
import { updateWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import SectionCard from "../shared/SectionCard";
import { dateTime } from "../utils/workspaceUtils";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary whitespace-nowrap";
const TD = "border-b border-light-dark/60 px-3 py-2 text-xs text-secondary align-top";

/** Style → Documents: certificates, test reports, PDFs … same name = new revision (PDF p.47). */
export default function StyleDocumentsPage({ articleId }: { articleId: string }) {
  const { documents } = useWorkspace(articleId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pendingType, setPendingType] = useState<string>("Document");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<IStyleDocument>();

  const patch = (id: string, p: Partial<IStyleDocument>) =>
    updateWorkspace(articleId, (ws) => ({ documents: patchById(ws.documents, id, p) }));

  const choose = (type: string) => {
    setPendingType(type);
    inputRef.current?.click();
  };

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      if (file.size > MAX_FILE_BYTES) {
        toast.error(`${file.name} is larger than 50 MB`);
        continue;
      }
      try {
        const id = newLocalId("sd");
        const stored = await saveFileBody(id, file);
        const image = isImageFile(file) ? await toThumbnail(file) : undefined;
        updateWorkspace(articleId, (ws) => {
          const existing = ws.documents.find((d) => d.name === file.name);
          const doc: IStyleDocument = {
            id,
            name: file.name,
            documentType: existing?.documentType ?? pendingType,
            revision: (existing?.revision ?? 0) + 1,
            revisionCreated: nowIso(),
            revisionDescription: "",
            file: stored,
            image,
          };
          if (existing) void deleteFileBody(existing.id);
          return {
            documents: existing ? ws.documents.map((d) => (d.id === existing.id ? doc : d)) : [...ws.documents, doc],
          };
        });
      } catch {
        toast.error(`Could not upload ${file.name}`);
      }
    }
    setBusy(false);
    toast.success("Documents uploaded");
  };

  return (
    <SectionCard
      title="Documents"
      actions={
        <div className="flex">
          <button type="button" disabled={busy} onClick={() => choose("Document")} className="inline-flex h-9 items-center gap-1 rounded-l-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90">
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />} Add Documents
          </button>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="Choose document type" className="inline-flex h-9 items-center rounded-r-md border-l border-white/30 bg-primary px-1.5 text-white hover:bg-primary/90">
                <ChevronDown className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              {STYLE_DOCUMENT_TYPES.map((t) => (
                <DropdownMenuItem key={t} onSelect={() => choose(t)}>Add {t}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={`${DOCUMENT_ACCEPT},.ai`}
            className="hidden"
            onChange={(e) => {
              void upload(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[64rem] border-collapse">
          <thead className="bg-[#E3E8F2]">
            <tr>{["Document", "Document Type", "Latest Revision", "Revision Created", "Revision Description", "File", "Image", "Actions"].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {documents.length === 0 && (
              <tr><td colSpan={8} className="p-10 text-center text-sm text-secondary-gary">No documents. Upload certificates, test reports, PDF or DOCX files with “Add Documents”.</td></tr>
            )}
            {documents.map((d) => (
              <tr key={d.id}>
                <td className={TD}>
                  <button type="button" onClick={() => void downloadFileBody(d.id, d.file)} className="max-w-56 text-left text-primary hover:underline">{d.name}</button>
                </td>
                <td className={TD}>
                  <select aria-label="Document type" value={d.documentType} onChange={(e) => patch(d.id, { documentType: e.target.value })} className="h-8 rounded border border-light-dark bg-white px-1 text-xs">
                    {STYLE_DOCUMENT_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </td>
                <td className={TD}>{d.revision}</td>
                <td className={TD}>{dateTime(d.revisionCreated)}</td>
                <td className="border-b border-light-dark/60 p-1">
                  <InlineTextCell value={d.revisionDescription} placeholder="Add description" maxLength={200} onCommit={(revisionDescription) => patch(d.id, { revisionDescription })} />
                </td>
                <td className={TD}><DocumentFileCell file={d.file} onClick={() => void downloadFileBody(d.id, d.file)} /></td>
                <td className={TD}><DocumentImageCell src={d.image} alt={d.name} /></td>
                <td className={TD}>
                  <div className="flex gap-1">
                    <button type="button" title="Download" onClick={() => void downloadFileBody(d.id, d.file)} className="text-secondary-gary hover:text-primary"><Download className="size-4" /></button>
                    <button type="button" title="Delete" onClick={() => setDeleting(d)} className="text-rose-500"><X className="size-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) {
            void deleteFileBody(deleting.id);
            updateWorkspace(articleId, (ws) => ({ documents: ws.documents.filter((x) => x.id !== deleting.id) }));
          }
          setDeleting(undefined);
        }}
        title={`Delete ${deleting?.name ?? "document"}?`}
        description="The file and all its revisions will be removed from this style."
      />
    </SectionCard>
  );
}
