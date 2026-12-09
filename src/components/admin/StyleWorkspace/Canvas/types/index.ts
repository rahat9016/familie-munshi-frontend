import {
  CanvasShapeKind,
  ICanvasElement,
  ICanvasPage,
  PaperSize,
} from "@/src/types/styleWorkspace";

export type CanvasTool = "select" | "line" | "arrow" | "pen" | "shape" | "text";

export interface DrawStyle {
  stroke: string;
  fill: string;
  strokeWidth: number;
}

export interface CanvasHeader {
  left: string;
  center: string;
  right: string;
}

export type ElementsUpdater = (els: ICanvasElement[]) => ICanvasElement[];

export interface CanvasPageProps {
  page: ICanvasPage;
  paper: { w: number; h: number };
  zoom: number;
  tool: CanvasTool;
  shapeKind: CanvasShapeKind;
  drawStyle: DrawStyle;
  header: CanvasHeader;
  /** Approved canvas: look, don't touch. */
  readOnly: boolean;
  selectedIds: string[];
  editingId: string | null;
  /** Image being cropped. */
  croppingId: string | null;
  onCrop: (id: string | null) => void;
  onSelect: (ids: string[]) => void;
  onEditText: (id: string | null) => void;
  /** Back to the select tool after one shape is drawn. */
  onToolDone: () => void;
  /** "set" records an undo step; "preview" is live (commit later). */
  updateElements: (fn: ElementsUpdater, mode: "set" | "preview") => void;
  commit: () => void;
  onDropImage: (src: string, x: number, y: number) => void;
  /** Picture files dragged in from the computer. */
  onDropFiles: (files: FileList, x: number, y: number) => void;
}

export interface CanvasToolbarProps {
  tool: CanvasTool;
  shapeKind: CanvasShapeKind;
  zoom: number;
  paper: PaperSize;
  canUndo: boolean;
  canRedo: boolean;
  hasSelection: boolean;
  onTool: (tool: CanvasTool) => void;
  onShape: (kind: CanvasShapeKind) => void;
  onZoom: (zoom: number) => void;
  onPaper: (paper: PaperSize) => void;
  onUndo: () => void;
  onRedo: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onAddPage: () => void;
  onSave: () => void;
  onSaveFinish: () => void;
  onCancel: () => void;
  onFullscreen: () => void;
  approved: boolean;
  busy: boolean;
  onApprove: () => void;
  onBackToDraft: () => void;
  onPdf: () => void;
  onPrint: () => void;
}

export interface CanvasFormatPanelProps {
  selected: ICanvasElement[];
  onChange: (patch: Partial<ICanvasElement>) => void;
  onAlign: (mode: AlignMode) => void;
  onArrange: (mode: ArrangeMode) => void;
  /** Single selected image only. */
  onCrop: () => void;
  onCropRatio: (ratio: number | null) => void;
  onReplaceImage: (files: FileList | null) => void;
  onResetImage: () => void;
}

export type AlignMode =
  | "left"
  | "center"
  | "right"
  | "top"
  | "middle"
  | "bottom"
  | "distributeH"
  | "distributeV";

export type ArrangeMode = "front" | "back" | "forward" | "backward" | "rotateLeft" | "rotateRight" | "flipH" | "flipV" | "duplicate";

export interface CanvasAssetsPanelProps {
  itemImages: { src: string; label: string }[];
  uploads: string[];
  dataRows: { label: string; value: string }[];
  onInsertImage: (src: string) => void;
  onInsertText: (text: string) => void;
  onUpload: (files: FileList | null) => void;
  onRemoveUpload: (src: string) => void;
}
