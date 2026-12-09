"use client";

import {
  deleteFileBody,
  DOCUMENT_ACCEPT,
  downloadFileBody,
  MAX_FILE_BYTES,
} from "@/src/components/admin/Documents/utils/documentUtils";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { ICellComment } from "@/src/types/common/cellComment";
import { IStyleDocument, STYLE_DOCUMENT_TYPES } from "@/src/types/styleWorkspace";
import { patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { ChevronDown, Loader2, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { updateWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import { StyleDocumentFormType, styleDocumentSchema } from "./Schema";
import StyleDocumentFormModal from "./StyleDocumentFormModal";
import { GetStyleDocumentColumns } from "./TableColumns/StyleDocumentColumns";
import {
  saveStyleDocument,
  toFormValues,
  toUploadedDocument,
} from "./utils/styleDocumentFormData";

/** Style → Documents: certificates, test reports, PDFs … same name = new revision. */
export default function StyleDocumentsPage({ articleId }: { articleId: string }) {
  const { documents } = useWorkspace(articleId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pendingType, setPendingType] = useState<string>("Document");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<IStyleDocument>();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<IStyleDocument>();
  const [commenting, setCommenting] = useState<{ id: string; key: string; header: string }>();

  const methods = useForm<StyleDocumentFormType>({
    resolver: yupResolver(styleDocumentSchema),
    defaultValues: toFormValues(),
  });

  const setDocuments = (fn: (docs: IStyleDocument[]) => IStyleDocument[]) =>
    updateWorkspace(articleId, (ws) => ({ documents: fn(ws.documents) }));

  const choose = (type: string) => {
    setPendingType(type);
    inputRef.current?.click();
  };

  const upload = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true);
    const known = [...documents];
    let uploaded = 0;
    for (const file of files) {
      if (file.size > MAX_FILE_BYTES) {
        toast.error(`${file.name} is larger than 50 MB`);
        continue;
      }
      try {
        const doc = await toUploadedDocument(
          file,
          pendingType,
          known.find((d) => d.name === file.name)
        );
        known.push(doc);
        setDocuments((docs) =>
          docs.some((d) => d.id === doc.id) ? patchById(docs, doc.id, doc) : [...docs, doc]
        );
        uploaded++;
      } catch {
        toast.error(`Could not upload ${file.name}`);
      }
    }
    setBusy(false);
    if (uploaded) toast.success(`${uploaded} document(s) uploaded`);
  };

  const openEdit = (item: IStyleDocument) => {
    methods.reset(toFormValues(item));
    setEditing(item);
  };

  const onSubmit = async (d: StyleDocumentFormType) => {
    if (!editing) return;
    if (documents.some((x) => x.id !== editing.id && x.name === d.name.trim())) {
      methods.setError("name", { message: "Another document already has this name" });
      return;
    }
    setSaving(true);
    try {
      const patch = await saveStyleDocument(editing, d);
      setDocuments((docs) => patchById(docs, editing.id, patch));
      toast.success("Document updated");
      setEditing(undefined);
    } catch (e) {
      toast.error((e as Error).message || "Could not save the document");
    } finally {
      setSaving(false);
    }
  };

  const move = (ids: string[], targetId: string, after: boolean) =>
    setDocuments((docs) => {
      const moving = docs.filter((d) => ids.includes(d.id));
      const rest = docs.filter((d) => !ids.includes(d.id));
      const at = rest.findIndex((d) => d.id === targetId) + (after ? 1 : 0);
      return [...rest.slice(0, at), ...moving, ...rest.slice(at)];
    });

  const setComment = (id: string, key: string, comment: ICellComment | null) =>
    setDocuments((docs) =>
      docs.map((d) => {
        if (d.id !== id) return d;
        const cellComments = { ...d.cellComments };
        if (comment) cellComments[key] = comment;
        else delete cellComments[key];
        return { ...d, cellComments };
      })
    );

  const columns = GetStyleDocumentColumns({
    onPatch: (item, patch) => setDocuments((docs) => patchById(docs, item.id, patch)),
    onDownload: (item) => void downloadFileBody(item.id, item.file),
    onEdit: openEdit,
    onDelete: setDeleting,
  });

  const commented = documents.find((d) => d.id === commenting?.id);

  return (
    // clip, not hidden: hidden would trap the sticky scroll arrows
    <section className="overflow-clip rounded-lg border border-light-dark bg-white">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-4 py-3">
        <h2 className="text-base font-semibold text-secondary">Documents</h2>
        <div className="flex">
          <button
            type="button"
            disabled={busy}
            onClick={() => choose("Document")}
            className="inline-flex h-9 items-center gap-1 rounded-l-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90"
          >
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
            Add Documents
          </button>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Choose document type"
                className="inline-flex h-9 items-center rounded-r-md border-l border-white/30 bg-primary px-1.5 text-white hover:bg-primary/90"
              >
                <ChevronDown className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              {STYLE_DOCUMENT_TYPES.map((t) => (
                <DropdownMenuItem key={t} onSelect={() => choose(t)}>
                  Add {t}
                </DropdownMenuItem>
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
              // Copied first: clearing the input empties its live FileList.
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              void upload(files);
            }}
          />
        </div>
      </header>

      <CommentGrid
        columns={columns}
        rows={documents}
        emptyMessage="No documents. Upload certificates, test reports, PDF or DOCX files with “Add Documents”."
        onMove={move}
        onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
        onResetComment={(row, column) => setComment(row.id, column.key, null)}
      />

      <FormProvider {...methods}>
        <StyleDocumentFormModal
          isOpen={!!editing}
          isPending={saving}
          currentFileName={editing?.file.name}
          onSubmit={onSubmit}
          onCancel={() => setEditing(undefined)}
        />
      </FormProvider>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(commenting.id, commenting.key, commentText(c.html) || c.color ? c : null);
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) {
            void deleteFileBody(deleting.id);
            setDocuments((docs) => docs.filter((d) => d.id !== deleting.id));
          }
          setDeleting(undefined);
        }}
        title={`Delete ${deleting?.name ?? "document"}?`}
        description="The file and all its revisions will be removed from this style."
      />
    </section>
  );
}
