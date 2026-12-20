"use client";

import { Button } from "@/src/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { cn } from "@/src/lib/utils";
import { PAPER_SIZES, PaperSize } from "@/src/types/styleWorkspace";
import {
  ArrowUpRight,
  ChevronDown,
  Copy,
  FileDown,
  FilePlus2,
  Maximize2,
  MousePointer2,
  PenLine,
  Pencil,
  Redo2,
  Printer,
  Save,
  Slash,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";
import { ReactNode } from "react";
import StatusPill from "../shared/StatusPill";
import { CanvasToolbarProps } from "./types";
import { ZOOMS } from "./utils/canvasDoc";
import { SHAPE_KINDS, shapePath } from "./utils/canvasShapes";

const ToolBtn = ({
  active,
  title,
  onClick,
  disabled,
  children,
}: {
  active?: boolean;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    aria-pressed={active}
    disabled={disabled}
    onClick={onClick}
    className={cn(
      "inline-flex size-8 items-center justify-center rounded-md text-secondary transition-colors disabled:opacity-35",
      active ? "bg-sky-100 text-sky-700" : "hover:bg-light"
    )}
  >
    {children}
  </button>
);

const Sep = () => <span className="mx-1 h-6 w-px bg-light-dark" />;

export const ShapeIcon = ({ kind }: { kind: (typeof SHAPE_KINDS)[number]["kind"] }) => (
  <svg viewBox="-2 -2 24 20" className="size-4" aria-hidden>
    <path d={shapePath(kind, 20, 16)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" />
  </svg>
);

export default function CanvasToolbar(p: CanvasToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-light-dark bg-white px-3 py-2">
      {p.approved ? (
        <>
          <StatusPill value="Approved" />
          <Button type="button" size="sm" variant="outline" onClick={p.onBackToDraft} className="h-8">
            Move to Draft
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={p.onCancel} className="h-8 text-sky-700">
            Close
          </Button>
          <span className="text-xs text-secondary-gary">Approved canvases can’t be edited.</span>
        </>
      ) : p.finished ? (
        <>
          <Button type="button" size="sm" onClick={p.onEdit} className="h-8 gap-1 bg-sky-600 text-white hover:bg-sky-700">
            <Pencil className="size-4" /> Edit
          </Button>
          <Button type="button" size="sm" onClick={p.onApprove} className="h-8 bg-emerald-600 text-white hover:bg-emerald-700">
            Approve
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={p.onCancel} className="h-8 text-sky-700">
            Close
          </Button>
        </>
      ) : (
        <>
      <Button type="button" size="sm" onClick={p.onSaveFinish} className="h-8 bg-sky-600 text-white hover:bg-sky-700">
        Save &amp; Finish
      </Button>
      <Button type="button" size="sm" onClick={p.onApprove} className="h-8 bg-emerald-600 text-white hover:bg-emerald-700">
        Approve
      </Button>
      <ToolBtn title="Save" onClick={p.onSave}>
        <Save className="size-4" />
      </ToolBtn>
      <Button type="button" size="sm" variant="ghost" onClick={p.onCancel} className="h-8 text-sky-700">
        Cancel
      </Button>
      <Sep />
      <ToolBtn title="Add page" onClick={p.onAddPage}>
        <FilePlus2 className="size-4" />
      </ToolBtn>
      <ToolBtn title="Duplicate (Ctrl+D)" onClick={p.onDuplicate} disabled={!p.hasSelection}>
        <Copy className="size-4" />
      </ToolBtn>
      <Sep />
      <ToolBtn title="Undo (Ctrl+Z)" onClick={p.onUndo} disabled={!p.canUndo}>
        <Undo2 className="size-4" />
      </ToolBtn>
      <ToolBtn title="Redo (Ctrl+Y)" onClick={p.onRedo} disabled={!p.canRedo}>
        <Redo2 className="size-4" />
      </ToolBtn>
      <ToolBtn title="Delete (Del)" onClick={p.onDelete} disabled={!p.hasSelection}>
        <Trash2 className="size-4" />
      </ToolBtn>
      <Sep />
      <ToolBtn title="Select (V) — drag a box or Shift/Ctrl+click to pick several; right-click for Copy / Paste" active={p.tool === "select"} onClick={() => p.onTool("select")}>
        <MousePointer2 className="size-4" />
      </ToolBtn>
      <ToolBtn title="Line (L)" active={p.tool === "line"} onClick={() => p.onTool("line")}>
        <Slash className="size-4" />
      </ToolBtn>
      <ToolBtn title="Arrow (A)" active={p.tool === "arrow"} onClick={() => p.onTool("arrow")}>
        <ArrowUpRight className="size-4" />
      </ToolBtn>
      <ToolBtn title="Free draw (P)" active={p.tool === "pen"} onClick={() => p.onTool("pen")}>
        <PenLine className="size-4" />
      </ToolBtn>
      <div className="flex items-center">
        <ToolBtn title="Shape (S)" active={p.tool === "shape"} onClick={() => p.onTool("shape")}>
          <ShapeIcon kind={p.shapeKind} />
        </ToolBtn>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Choose shape" className="inline-flex h-8 w-5 items-center justify-center rounded-md hover:bg-light">
              <ChevronDown className="size-3" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="grid w-56 grid-cols-5 gap-1 bg-white p-2">
            {SHAPE_KINDS.map((s) => (
              <DropdownMenuItem
                key={s.kind}
                title={s.label}
                onSelect={() => {
                  p.onShape(s.kind);
                  p.onTool("shape");
                }}
                className="flex size-9 items-center justify-center text-rose-600"
              >
                <ShapeIcon kind={s.kind} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ToolBtn title="Text (T)" active={p.tool === "text"} onClick={() => p.onTool("text")}>
        <Type className="size-4" />
      </ToolBtn>
        </>
      )}

      <div className="ml-auto flex items-center gap-2 text-xs text-secondary">
        <label className="flex items-center gap-1">
          Zoom:
          <select
            value={p.zoom}
            onChange={(e) => p.onZoom(e.target.value === "fit" ? "fit" : Number(e.target.value))}
            className="h-8 rounded-md border border-light-dark bg-white px-1"
          >
            <option value="fit">Fit width</option>
            {ZOOMS.map((z) => (
              <option key={z} value={z}>
                {z}%
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1">
          Paper Size:
          <select
            value={p.paper}
            disabled={p.approved || p.finished}
            onChange={(e) => p.onPaper(e.target.value as PaperSize)}
            className="h-8 rounded-md border border-light-dark bg-white px-1"
          >
            {Object.keys(PAPER_SIZES).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <Button type="button" size="sm" variant="outline" disabled={p.busy} onClick={p.onPdf} className="h-8 gap-1">
          <FileDown className="size-4" /> PDF
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={p.busy} onClick={p.onPrint} className="h-8 gap-1">
          <Printer className="size-4" /> Print
        </Button>
        <ToolBtn title="Full screen" onClick={p.onFullscreen}>
          <Maximize2 className="size-4" />
        </ToolBtn>
      </div>
    </div>
  );
}
