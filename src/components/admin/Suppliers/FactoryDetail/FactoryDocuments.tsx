"use client";

import {
  deleteFileBody,
  downloadFileBody,
  MAX_FILE_BYTES,
  saveFileBody,
} from "@/src/components/admin/Documents/utils/documentUtils";
import { formatBytes } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { ISupplier, ISupplierDocument } from "@/src/types/supplier";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { format } from "date-fns";
import { Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "react-toastify";
import { supplierActions } from "../hooks/useSupplierList";

const TH = "border-b border-light-dark px-4 py-2.5 text-left text-xs font-semibold text-secondary-dark";
const TD = "border-b border-light-dark/60 px-4 py-2.5 text-sm text-secondary";

/** Factory → Document: certificates, audits, price lists … (PDF p.3). */
export default function FactoryDocuments({ supplier, addedBy }: { supplier: ISupplier; addedBy: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<ISupplierDocument>();

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      if (file.size > MAX_FILE_BYTES) {
        toast.error(`${file.name} is larger than 50 MB`);
        continue;
      }
      try {
        const id = newLocalId("sdoc");
        const stored = await saveFileBody(id, file);
        supplierActions.addDocument(supplier.id, { id, file: stored, addedAt: nowIso(), addedBy });
      } catch {
        toast.error(`Could not upload ${file.name}`);
      }
    }
    setBusy(false);
  };

  return (
    <section className="overflow-hidden rounded-lg border border-light-dark bg-white">
      <header className="flex items-center justify-between border-b border-light-dark bg-light/50 px-4 py-3">
        <h2 className="text-sm font-semibold text-secondary-dark">Documents</h2>
        <Button type="button" size="sm" disabled={busy} onClick={() => inputRef.current?.click()} className="gap-1.5 bg-primary text-white hover:bg-primary/90">
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
          Add Document
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            void upload(e.target.files);
            e.target.value = "";
          }}
        />
      </header>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse">
          <thead>
            <tr>
              <th className={TH}>Name</th>
              <th className={TH}>Type</th>
              <th className={TH}>Size</th>
              <th className={TH}>Added</th>
              <th className={TH}>Added By</th>
              <th className={`${TH} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {supplier.documents.length === 0 && (
              <tr>
                <td colSpan={6} className="p-10 text-center text-sm text-secondary-gary">
                  No documents yet — upload certificates, audits or price lists with “Add Document”, or drop files here.
                </td>
              </tr>
            )}
            {supplier.documents.map((d) => (
              <tr key={d.id} className="hover:bg-light/40">
                <td className={TD}>
                  <button type="button" onClick={() => void downloadFileBody(d.id, d.file)} className="text-left font-medium text-secondary-dark hover:text-primary hover:underline">
                    {d.file.name}
                  </button>
                </td>
                <td className={TD}>{d.file.type}</td>
                <td className={TD}>{formatBytes(d.file.size)}</td>
                <td className={TD}>{format(new Date(d.addedAt), "dd MMM yyyy, HH:mm")}</td>
                <td className={TD}>{d.addedBy}</td>
                <td className={`${TD} text-right`}>
                  <button type="button" aria-label={`Delete ${d.file.name}`} onClick={() => setDeleting(d)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="size-4" />
                  </button>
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
            supplierActions.removeDocument(supplier.id, deleting.id);
          }
          setDeleting(undefined);
        }}
        title={`Delete ${deleting?.file.name ?? "document"}?`}
        description="The file will be removed from this factory."
      />
    </section>
  );
}
