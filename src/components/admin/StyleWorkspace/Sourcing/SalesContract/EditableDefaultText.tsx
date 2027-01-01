"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { BookmarkCheck, BookmarkX } from "lucide-react";
import { EditableDefaultTextProps } from "./types";

const BTN =
  "inline-flex h-7 items-center gap-1 rounded border border-light-dark bg-white px-2 text-[11px] font-medium text-secondary hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";

/**
 * Tax / Legal text: edit it here; "Default" makes this text the one every
 * contract without its own text shows, "Cancel Default" stops that.
 */
export default function EditableDefaultText({
  label,
  value,
  savedDefault,
  onCommit,
  onSetDefault,
  onCancelDefault,
}: EditableDefaultTextProps) {
  const isDefault = savedDefault !== null && savedDefault === value;
  return (
    <div className="space-y-1.5">
      <InlineTextCell
        multiline
        value={value}
        maxLength={4000}
        className="text-xs leading-relaxed"
        ariaLabel={label}
        onCommit={onCommit}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={BTN} onClick={onSetDefault} disabled={isDefault} title="New contracts show this text">
          <BookmarkCheck className="size-3.5" /> Default
        </button>
        <button type="button" className={BTN} onClick={onCancelDefault} disabled={savedDefault === null} title="New contracts show the standard text again">
          <BookmarkX className="size-3.5" /> Cancel Default
        </button>
        {isDefault && <span className="text-[11px] font-medium text-emerald-700">Default text</span>}
      </div>
    </div>
  );
}
