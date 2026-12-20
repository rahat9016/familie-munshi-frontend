"use client";

import {
  deleteFileBody,
  downloadFileBody,
  MAX_FILE_BYTES,
  saveFileBody,
} from "@/src/components/admin/Documents/utils/documentUtils";
import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { ISupplierDocument } from "@/src/types/supplier";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { supplierActions } from "../../hooks/useSupplierList";
import RenameDocumentModal from "./RenameDocumentModal";
import { RenameDocumentFormType, renameDocumentSchema } from "./Schema";
import { GetSupplierDocumentColumns } from "./TableColumns/SupplierDocumentColumns";
import { DocumentCommentState, FactoryDocumentsProps } from "./types";
import {
  renamedFileName,
  splitFileName,
  toRenameValues,
} from "./utils/supplierDocumentFormData";

/** Factory → Document: certificates, audits, price lists … Click a name to read it. */
export default function FactoryDocuments({
  supplier,
  addedBy,
}: FactoryDocumentsProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<ISupplierDocument>();
  const [renaming, setRenaming] = useState<ISupplierDocument>();
  const [commenting, setCommenting] = useState<DocumentCommentState>();

  const methods = useForm<RenameDocumentFormType>({
    resolver: yupResolver(renameDocumentSchema),
    defaultValues: toRenameValues(""),
  });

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
        supplierActions.addDocument(supplier.id, {
          id,
          file: stored,
          addedAt: nowIso(),
          addedBy,
        });
      } catch {
        toast.error(`Could not upload ${file.name}`);
      }
    }
    setBusy(false);
  };

  const openRename = (doc: ISupplierDocument) => {
    methods.reset(toRenameValues(doc.file.name));
    setRenaming(doc);
  };

  const allColumns = GetSupplierDocumentColumns(supplier.id, {
    onRename: openRename,
    onDownload: (d) => void downloadFileBody(d.id, d.file),
    onDelete: setDeleting,
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder(
    "supplier-documents",
    movable.map((c) => c.key)
  );
  const columns = [...layout.order, "actions"].flatMap((k) =>
    allColumns.filter((c) => c.key === k)
  );
  const commented = supplier.documents.find((d) => d.id === commenting?.id);

  const extension = splitFileName(renaming?.file.name ?? "").extension;
  const onRename = (data: RenameDocumentFormType) => {
    if (!renaming) return;
    const name = renamedFileName(data, extension);
    const taken = supplier.documents.some(
      (d) =>
        d.id !== renaming.id && d.file.name.toLowerCase() === name.toLowerCase()
    );
    if (taken) {
      methods.setError("name", { message: `"${name}" already exists` });
      return;
    }
    supplierActions.renameDocument(supplier.id, renaming.id, name);
    toast.success(`Renamed to "${name}"`);
    setRenaming(undefined);
  };

  return (
    <section className="overflow-hidden rounded-lg border border-light-dark bg-white">
      <header className="flex items-center justify-between border-b border-light-dark bg-light/50 px-4 py-3">
        <h2 className="text-sm font-semibold text-secondary-dark">Documents</h2>
        <div className="flex items-center gap-2">
          <RearrangeMenu
            order={layout.order}
            labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
            onChange={layout.setOrder}
            onReset={layout.reset}
          />
          <Button
            type="button"
            size="sm"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="gap-1.5 bg-primary text-white hover:bg-primary/90"
          >
            {busy ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Upload className="size-3.5" />
            )}
            Add Document
          </Button>
        </div>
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
      <CommentGrid
        columns={columns}
        rows={supplier.documents}
        emptyMessage="No documents yet — upload certificates, audits or price lists with “Add Document”."
        onMove={(ids, targetId, after) =>
          supplierActions.moveDocuments(supplier.id, ids, targetId, after)
        }
        onColumnMove={layout.move}
        onEditComment={(row, column) =>
          setCommenting({ id: row.id, key: column.key, header: column.header })
        }
        onResetComment={(row, column) =>
          supplierActions.setDocumentComment(
            supplier.id,
            row.id,
            column.key,
            null
          )
        }
      />

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.file.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            supplierActions.setDocumentComment(
              supplier.id,
              commented.id,
              commenting.key,
              commentText(c.html) || c.color ? c : null
            );
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <FormProvider {...methods}>
        <RenameDocumentModal
          isOpen={!!renaming}
          extension={extension}
          onSubmit={onRename}
          onCancel={() => setRenaming(undefined)}
        />
      </FormProvider>

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) {
            void deleteFileBody(deleting.id);
            supplierActions.removeDocument(supplier.id, deleting.id);
            toast.info(`"${deleting.file.name}" deleted`);
          }
          setDeleting(undefined);
        }}
        title={`Delete ${deleting?.file.name ?? "document"}?`}
        description="The file will be removed from this factory."
      />
    </section>
  );
}
