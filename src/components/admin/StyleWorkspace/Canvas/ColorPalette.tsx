"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { PALETTE } from "./utils/palette";

const NONE_BG =
  "linear-gradient(45deg,transparent 46%,#E11D48 46%,#E11D48 54%,transparent 54%)";

interface ColorGridProps {
  /** "#RRGGBB", "none" or "". */
  value: string;
  onPick: (color: string) => void;
  /** Offer "no colour" as the first cell. */
  allowNone?: boolean;
}

/** 10 × 7 colour grid with a hex box underneath. */
export function ColorGrid({ value, onPick, allowNone = false }: ColorGridProps) {
  const [hex, setHex] = useState("");
  const current = value.toUpperCase();

  const applyHex = () => {
    const clean = hex.trim().replace(/^#/, "");
    if (/^([\da-f]{3}|[\da-f]{6})$/i.test(clean)) {
      const long = clean.length === 3 ? clean.replace(/./g, "$&$&") : clean;
      onPick(`#${long.toUpperCase()}`);
      setHex("");
    }
  };

  return (
    <div>
      <div className="grid w-max grid-cols-10 gap-0.5">
        {PALETTE.map((c, i) => {
          const none = allowNone && i === 0;
          const color = none ? "none" : c;
          return (
            <button
              key={i}
              type="button"
              title={none ? "None" : c}
              aria-label={none ? "No colour" : c}
              // Keep the text selection while picking.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onPick(color)}
              style={none ? { backgroundImage: NONE_BG } : { background: c }}
              className={cn(
                "size-5 rounded-sm border border-black/10 hover:scale-110",
                current === color.toUpperCase() && "ring-2 ring-sky-500"
              )}
            />
          );
        })}
      </div>
      <label className="mt-2 flex items-center gap-2 text-xs text-secondary">
        Hex colour
        <span className="size-5 shrink-0 rounded border border-light-dark" style={{ background: value || "none" }} />
        <input
          value={hex}
          placeholder={value.startsWith("#") ? value : "#000000"}
          maxLength={7}
          onChange={(e) => setHex(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            applyHex();
          }}
          onBlur={applyHex}
          className="h-7 w-20 rounded border border-light-dark px-1.5 uppercase outline-none focus:border-sky-500"
        />
      </label>
    </div>
  );
}

/** Colour button that opens the grid. */
export default function ColorPalette({ label, ...grid }: ColorGridProps & { label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          title={label}
          className="inline-flex h-7 items-center gap-1 rounded border border-light-dark bg-white px-1 hover:border-sky-500"
        >
          <span
            className="h-4 w-8 rounded-sm border border-black/10"
            style={grid.value === "none" ? { backgroundImage: NONE_BG } : { background: grid.value }}
          />
          <ChevronDown className="size-3" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto bg-white p-2">
        <ColorGrid
          {...grid}
          onPick={(c) => {
            grid.onPick(c);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
