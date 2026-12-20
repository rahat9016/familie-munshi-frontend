"use client";

import { cn } from "@/src/lib/utils";
import { useEffect, useRef } from "react";
import { CanvasContextMenuProps } from "./types";

const WIDTH = 208;
const ROW_H = 32;

/** Right-click menu on the canvas page: cut / copy / paste and friends. */
export default function CanvasContextMenu({ at, items, onClose }: CanvasContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    // Capture: the canvas grabs the pointer, so a bubbling listener would miss it.
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onClose);
    window.addEventListener("blur", onClose);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onClose);
      window.removeEventListener("blur", onClose);
    };
  }, [onClose]);

  // Keep the whole menu on screen.
  const left = Math.max(4, Math.min(at.x, window.innerWidth - WIDTH - 4));
  const top = Math.max(4, Math.min(at.y, window.innerHeight - items.length * ROW_H - 12));

  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Canvas actions"
      onContextMenu={(e) => e.preventDefault()}
      className="fixed z-50 rounded-md border border-light-dark bg-white p-1 shadow-lg"
      style={{ left, top, width: WIDTH }}
    >
      {items.map(({ key, label, icon: Icon, shortcut, disabled, danger, onSelect }) => (
        <button
          key={key}
          type="button"
          role="menuitem"
          disabled={disabled}
          onClick={() => {
            onSelect();
            onClose();
          }}
          className={cn(
            "flex h-8 w-full items-center gap-2 rounded px-2 text-left text-sm transition-colors disabled:pointer-events-none disabled:opacity-40",
            danger ? "text-red-600 hover:bg-red-50" : "text-secondary hover:bg-light"
          )}
        >
          <Icon className="size-4 shrink-0" />
          <span className="flex-1">{label}</span>
          {shortcut && <span className="text-[11px] text-secondary-gary">{shortcut}</span>}
        </button>
      ))}
    </div>
  );
}
