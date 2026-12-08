"use client";

import TextEditor from "@/src/components/shared/text-editor/TextEditor";
import { Button } from "@/src/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { useState } from "react";
import { ICellComment } from "@/src/types/common/cellComment";
import { COMMENT_COLORS } from "./commentColors";

interface CommentModalProps {
  /** Shown under the title, e.g. "Material Description · AD-OT-1245120". */
  context: string;
  initial?: ICellComment;
  onSave: (comment: ICellComment) => void;
  onClose: () => void;
}

/** Edit Comment: pick a highlight color and write a rich-text note. Mount with a key per cell. */
export default function CommentModal({ context, initial, onSave, onClose }: CommentModalProps) {
  const [html, setHtml] = useState(initial?.html ?? "");
  const [color, setColor] = useState(initial?.color ?? "");

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-white sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-secondary">Edit Comment</DialogTitle>
          <p className="text-xs text-secondary-gary">{context}</p>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-secondary">Colors</span>
          {COMMENT_COLORS.map((c) => (
            <button
              key={c.label}
              type="button"
              title={c.label}
              aria-label={`Highlight ${c.label}`}
              aria-pressed={color === c.value}
              onClick={() => setColor(c.value)}
              style={{ background: c.value || "#FFFFFF" }}
              className={cn(
                "size-6 rounded border transition-shadow",
                color === c.value ? "border-sky-600 ring-2 ring-sky-300" : "border-light-dark"
              )}
            />
          ))}
        </div>

        <div className="min-h-64">
          <TextEditor value={html} onChange={setHtml} />
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={() => onSave({ html, color })} className="bg-sky-600 text-white hover:bg-sky-700">
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
