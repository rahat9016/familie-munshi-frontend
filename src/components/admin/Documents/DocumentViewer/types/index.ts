import { IStyleDocument } from "@/src/types/styleWorkspace";
import { FoundDocument } from "../../hooks/useDocumentStore";
import { DocumentPreviewKind } from "../../utils/documentUtils";

/** `image` shows the preview picture instead of the file itself. */
export type DocumentViewMode = "file" | "image";

/** Library document, or one uploaded on a style. */
export type ViewerDocument =
  | FoundDocument
  | { section: "style"; document: IStyleDocument };

/** What the viewer tab loaded for one document id. */
export interface LoadedDocument {
  found: ViewerDocument;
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
  found?: ViewerDocument;
  onDownload?: () => void;
}

export interface DocumentPreviewProps {
  loaded: LoadedDocument;
  /** Blob URL for PDF / image / video. */
  url?: string;
  onDownload: () => void;
}
