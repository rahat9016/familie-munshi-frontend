"use client";

import { ISize, ISizeRange } from "@/src/types/sizeChart";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { inOrder, sizeOptions, sizesText } from "../utils/styleSizes";
import SizeGridModal from "./SizeGridModal";
import SizePickerModal from "./SizePickerModal";

interface SizesCellProps {
  range?: ISizeRange;
  master: ISize[];
  sizes: string[];
  locked: boolean;
  onChange: (sizes: string[]) => void;
}

/** Sizes of this style. The text opens the list, the arrow opens the size grid. */
export default function SizesCell({ range, master, sizes, locked, onChange }: SizesCellProps) {
  const [open, setOpen] = useState<"list" | "grid">();
  const options = sizeOptions(range, master);
  const text = sizesText(sizes, options, range);
  const modal = {
    options,
    master,
    initial: sizes,
    locked,
    onSave: (next: string[]) => {
      onChange(inOrder(next, options));
      setOpen(undefined);
    },
    onClose: () => setOpen(undefined),
  };

  return (
    <div className="flex items-start gap-1">
      <button
        type="button"
        aria-label={`Sizes: ${text || "empty"}`}
        disabled={locked}
        onClick={() => setOpen("list")}
        className="min-h-8 min-w-0 flex-1 rounded px-2 py-1.5 text-left text-xs text-secondary hover:bg-black/5 disabled:cursor-not-allowed disabled:hover:bg-transparent"
      >
        {text || "Select"}
      </button>
      <button type="button" title="Show the size grid" aria-label="Show the size grid" onClick={() => setOpen("grid")} className="mr-3 mt-1.5 text-secondary-gary hover:text-primary">
        <ExternalLink className="size-4" />
      </button>
      {open === "list" && <SizePickerModal {...modal} />}
      {open === "grid" && <SizeGridModal {...modal} />}
    </div>
  );
}
