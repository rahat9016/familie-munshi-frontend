import { findDocument } from "../../hooks/useDocumentStore";
import { loadDocumentBlob, previewKindOf } from "../../utils/documentUtils";
import { LoadedDocument } from "../types";

/** Metadata from the saved store + file body from IndexedDB. */
export const loadDocumentView = async (
  id: string
): Promise<LoadedDocument | null> => {
  const found = findDocument(id);
  if (!found) return null;
  const kind = previewKindOf(found.document.file);
  const blob = await loadDocumentBlob(found.document).catch(() => null);
  const text = blob && kind === "text" ? await blob.text() : undefined;
  return { found, kind, blob, text };
};
