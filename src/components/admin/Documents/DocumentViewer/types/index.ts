import { FoundDocument } from "../../hooks/useDocumentStore";
import { DocumentPreviewKind } from "../../utils/documentUtils";

/** What the viewer tab loaded for one document id. */
export interface LoadedDocument {
  found: FoundDocument;
  kind: DocumentPreviewKind;
  /** `null` → no file body stored yet. */
  blob: Blob | null;
  /** Decoded body for text files (TXT / CSV). */
  text?: string;
}

export type DocumentViewState =
  | { status: "loading" }
  | { status: "not-found" }
  | ({ status: "ready"; url?: string } & LoadedDocument);

export interface DocumentViewerHeaderProps {
  found?: FoundDocument;
  onDownload?: () => void;
}

export interface DocumentPreviewProps {
  loaded: LoadedDocument;
  /** Blob URL for PDF / image / video. */
  url?: string;
  onDownload: () => void;
}
