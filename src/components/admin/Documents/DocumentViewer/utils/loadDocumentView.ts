import { findStyleDocument } from "@/src/components/admin/StyleWorkspace/hooks/useWorkspaceStore";
import { findDocument } from "../../hooks/useDocumentStore";
import {
  loadDocumentBlob,
  loadFileBlob,
  loadFullImage,
  previewKindOf,
} from "../../utils/documentUtils";
import { DocumentViewMode, LoadedDocument, ViewerDocument } from "../types";

const findAny = (id: string): ViewerDocument | undefined => {
  const library = findDocument(id);
  if (library) return library;
  const style = findStyleDocument(id);
  return style && { section: "style", document: style };
};

const loadBlob = (found: ViewerDocument) =>
  found.section === "style"
    ? loadFileBlob(found.document.id, found.document.file)
    : loadDocumentBlob(found.document);

/** Full-size preview picture, else the table thumbnail. */
const loadImage = async ({ document: doc }: ViewerDocument) => {
  const src = (await loadFullImage(doc.id, doc.file)) ?? doc.image;
  return src ? (await fetch(src)).blob() : null;
};

/** Metadata from the saved store + file body from IndexedDB. */
export const loadDocumentView = async (
  id: string,
  mode: DocumentViewMode = "file"
): Promise<LoadedDocument | null> => {
  const found = findAny(id);
  if (!found) return null;
  if (mode === "image")
    return {
      found,
      kind: "image",
      blob: await loadImage(found).catch(() => null),
    };
  const kind = previewKindOf(found.document.file);
  const blob = await loadBlob(found).catch(() => null);
  const text = blob && kind === "text" ? await blob.text() : undefined;
  return { found, kind, blob, text };
};
