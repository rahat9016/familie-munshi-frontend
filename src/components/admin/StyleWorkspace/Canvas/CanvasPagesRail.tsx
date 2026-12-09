"use client";

import { cn } from "@/src/lib/utils";
import { ICanvasPage } from "@/src/types/styleWorkspace";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { CanvasPageThumb } from "./CanvasPage";

interface CanvasPagesRailProps {
  pages: ICanvasPage[];
  paper: { w: number; h: number };
  pageIndex: number;
  readOnly: boolean;
  onSelect: (index: number) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  /** Move page `id` before / after `targetId`. */
  onMove: (id: string, targetId: string, after: boolean) => void;
}

/** Page thumbnails: click to open, drag up/down to re-arrange, × on hover to delete. */
export default function CanvasPagesRail({ pages, paper, pageIndex, readOnly, onSelect, onAdd, onRemove, onMove }: CanvasPagesRailProps) {
  const [dragId, setDragId] = useState<string>();
  const [dropAt, setDropAt] = useState<{ id: string; after: boolean }>();
  const end = () => {
    setDragId(undefined);
    setDropAt(undefined);
  };

  return (
    <div className="h-full overflow-y-auto bg-light/50 p-2">
      {pages.map((p, i) => (
        <div
          key={p.id}
          draggable={!readOnly && pages.length > 1}
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", `Page ${i + 1}`);
            setDragId(p.id);
          }}
          onDragEnd={end}
          onDragOver={(e) => {
            if (!dragId) return;
            e.preventDefault();
            const r = e.currentTarget.getBoundingClientRect();
            setDropAt({ id: p.id, after: e.clientY > r.top + r.height / 2 });
          }}
          onDrop={(e) => {
            if (!dragId) return;
            e.preventDefault();
            if (dropAt && dragId !== dropAt.id) onMove(dragId, dropAt.id, dropAt.after);
            end();
          }}
          className={cn(
            "group relative mb-2",
            dragId === p.id && "opacity-40",
            dragId &&
              dropAt?.id === p.id &&
              (dropAt.after ? "shadow-[0_3px_0_#0284C7]" : "shadow-[0_-3px_0_#0284C7]")
          )}
        >
          <button
            type="button"
            title={readOnly || pages.length === 1 ? undefined : "Drag to re-arrange pages"}
            onClick={() => onSelect(i)}
            className={cn("flex w-full gap-1 text-left", i === pageIndex ? "text-sky-700" : "text-secondary-gary")}
          >
            <span className="w-3 text-xs font-semibold">{i + 1}</span>
            <span
              className={cn(
                "pointer-events-none min-w-0 flex-1 overflow-hidden rounded border",
                i === pageIndex ? "border-sky-500 ring-2 ring-sky-200" : "border-light-dark"
              )}
            >
              <CanvasPageThumb page={p} paper={paper} />
            </span>
          </button>
          {!readOnly && pages.length > 1 && (
            <button
              type="button"
              title="Delete page"
              aria-label={`Delete page ${i + 1}`}
              onClick={() => onRemove(i)}
              className="absolute right-1 top-1 flex size-5 items-center justify-center rounded bg-white text-rose-500 opacity-0 shadow focus-visible:opacity-100 group-hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      ))}
      {!readOnly && (
        <button
          type="button"
          onClick={onAdd}
          className="ml-4 flex w-[calc(100%-1rem)] items-center justify-center gap-1 rounded border border-dashed border-light-dark py-2 text-xs text-secondary-gary hover:border-sky-500 hover:text-sky-700"
        >
          <Plus className="size-3" /> Page
        </button>
      )}
    </div>
  );
}
