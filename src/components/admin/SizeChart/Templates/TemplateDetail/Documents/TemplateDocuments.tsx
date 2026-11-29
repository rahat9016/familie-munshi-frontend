"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { ITemplateDocument } from "@/src/types/sizeChart";
import { deleteImage, getImage, putImage } from "@/src/utils/imageStore";
import { formatDateTime } from "@/src/utils/formatDateTime";
import { Download, FileText, Loader2, Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "react-toastify";
import InlineTextCell from "../../../shared/InlineTextCell";
import {
  fileExtension,
  formatBytes,
  MAX_DOCUMENT_BYTES,
  newId,
  nowIso,
  readFileAsDataUrl,
} from "../../../utils/sizeChartUtils";
import { TemplateDocumentsProps } from "../types";

/** File bodies live in IndexedDB; only metadata goes in the store. */
const blobKey = (id: string) => `size-chart-doc:${id}`;

const ACCEPT = ".ai,.rul,.dxf,.dxl,.pdf,.zip,.png,.jpg,.jpeg,.xlsx,.xls,.csv";

const TYPE_TINT: Record<string, string> = {
  PDF: "bg-rose-50 text-rose-600",
  DXF: "bg-sky-50 text-sky-700",
  RUL: "bg-violet-50 text-violet-700",
  AI: "bg-amber-50 text-amber-700",
  ZIP: "bg-light text-secondary",
};

/** AI / RUL / DXF / PDF uploads — click a file name to download it. */
export default function TemplateDocuments({
  documents,
  onChange,
}: TemplateDocumentsProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<ITemplateDocument>();

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    let next = [...documents];
    for (const file of Array.from(files)) {
      if (file.size > MAX_DOCUMENT_BYTES) {
        toast.error(`${file.name} is larger than 15 MB`);
        continue;
      }
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const existing = next.find((d) => d.name === file.name);
        const doc: ITemplateDocument = {
          id: newId("doc"),
          name: file.name,
          type: fileExtension(file.name),
          size: file.size,
          version: (existing?.version ?? 0) + 1,
          description: existing?.description ?? "",
          createdAt: nowIso(),
        };
        await putImage(blobKey(doc.id), dataUrl);
        // Same file name = new revision replacing the old one.
        if (existing) {
          void deleteImage(blobKey(existing.id));
          next = next.map((d) => (d.id === existing.id ? doc : d));
        } else {
          next = [...next, doc];
        }
      } catch {
        toast.error(`Could not upload ${file.name}`);
      }
    }
    onChange(next);
    setUploading(false);
  };

  const download = async (doc: ITemplateDocument) => {
    const dataUrl = await getImage(blobKey(doc.id));
    if (!dataUrl) {
      toast.info("This sample file has no stored content — upload it again.");
      return;
    }
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = doc.name;
    a.click();
  };

  const confirmDelete = () => {
    if (!deleting) return;
    void deleteImage(blobKey(deleting.id));
    onChange(documents.filter((d) => d.id !== deleting.id));
    toast.success(`${deleting.name} removed`);
    setDeleting(undefined);
  };

  return (
    <section className="overflow-hidden rounded-lg border border-light-dark bg-white">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-5 py-3">
        <div>
          <h2 className="text-base font-semibold text-secondary">Documents</h2>
          <p className="text-xs text-secondary-gary">
            AI, RUL, DXF, PDF, ZIP · up to 15 MB each · same name = new revision
          </p>
        </div>
        <Button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="h-10 gap-1.5 bg-primary text-white hover:bg-primary/90"
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          Add Documents
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => {
            void upload(e.target.files);
            e.target.value = "";
          }}
        />
      </header>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-[#E3E8F2] text-left text-xs font-semibold text-secondary">
              <th className="min-w-64 border-b border-light-dark px-4 py-2.5">
                Document
              </th>
              <th className="border-b border-light-dark px-4 py-2.5">Type</th>
              <th className="border-b border-light-dark px-4 py-2.5 text-center">
                Revision
              </th>
              <th className="min-w-40 border-b border-light-dark px-4 py-2.5">
                Revision Created
              </th>
              <th className="min-w-56 border-b border-light-dark px-4 py-2.5">
                Revision Description
              </th>
              <th className="border-b border-light-dark px-4 py-2.5 text-right">
                Size
              </th>
              <th className="border-b border-light-dark px-4 py-2.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {documents.length === 0 && (
              <tr>
                <td colSpan={7} className="p-12 text-center">
                  <FileText className="mx-auto mb-2 size-8 text-secondary-gary/50" />
                  <p className="text-sm text-secondary-gary">
                    No documents yet. Upload pattern files with “Add Documents”.
                  </p>
                </td>
              </tr>
            )}
            {documents.map((d) => (
              <tr
                key={d.id}
                className="border-b border-light-dark/60 hover:bg-light/30"
              >
                <td className="px-4 py-2">
                  <button
                    type="button"
                    onClick={() => download(d)}
                    className="flex items-center gap-2 text-left text-primary hover:underline"
                  >
                    <FileText className="size-4 shrink-0" />
                    <span className="break-all">{d.name}</span>
                  </button>
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${TYPE_TINT[d.type] ?? "bg-light text-secondary"}`}
                  >
                    {d.type}
                  </span>
                </td>
                <td className="px-4 py-2 text-center text-secondary">
                  {d.version}
                </td>
                <td className="px-4 py-2 text-secondary-gary">
                  {formatDateTime(d.createdAt)}
                </td>
                <td className="p-1">
                  <InlineTextCell
                    value={d.description}
                    placeholder="Add description"
                    maxLength={200}
                    ariaLabel={`Description for ${d.name}`}
                    onCommit={(v) =>
                      onChange(
                        documents.map((x) =>
                          x.id === d.id ? { ...x, description: v } : x
                        )
                      )
                    }
                  />
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-right text-secondary-gary">
                  {formatBytes(d.size)}
                </td>
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      title="Download"
                      onClick={() => download(d)}
                      className="inline-flex size-8 items-center justify-center rounded-md text-secondary-gary hover:bg-light hover:text-primary"
                    >
                      <Download className="size-4" />
                    </button>
                    <button
                      type="button"
                      title="Delete"
                      onClick={() => setDeleting(d)}
                      className="inline-flex size-8 items-center justify-center rounded-md text-secondary-gary hover:bg-light hover:text-rose-500"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer className="border-t border-light-dark px-5 py-2 text-xs text-secondary-gary">
        Displaying {documents.length} result{documents.length === 1 ? "" : "s"}
      </footer>

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title={`Delete ${deleting?.name ?? "document"}?`}
        description="The file will be removed from this template."
      />
    </section>
  );
}
