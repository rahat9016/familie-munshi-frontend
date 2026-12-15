"use client";

import { Popover, PopoverAnchor, PopoverContent } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import DOMPurify from "dompurify";
import { useRef, useState } from "react";
import { ICellComment } from "@/src/types/common/cellComment";

interface CellCommentTriggerProps {
  comment?: ICellComment;
  onEdit: () => void;
  onReset: () => void;
  /** Show the comment, but no Edit / Reset. */
  readOnly?: boolean;
}

/**
 * Corner controls of one list cell (PDF p.1–3): a dot bottom-right opens
 * "Edit Comment" on hover; a cell with a comment gets a red corner marker and
 * the hover card shows the comment with Edit / Reset.
 */
export default function CellCommentTrigger({ comment, onEdit, onReset, readOnly = false }: CellCommentTriggerProps) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const has = !!comment?.html;

  if (readOnly && !has) return null;

  const show = () => {
    clearTimeout(timer.current);
    setOpen(true);
  };
  // Small delay so the pointer can travel from the dot into the card.
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {has && (
        <span
          aria-hidden
          onMouseEnter={show}
          onMouseLeave={hide}
          className="absolute right-0 top-0 size-0 border-l-[8px] border-t-[8px] border-l-transparent border-t-red-500"
        />
      )}
      <PopoverAnchor asChild>
        <button
          type="button"
          aria-label={has ? "Show comment" : "Add comment"}
          onMouseEnter={show}
          onMouseLeave={hide}
          onFocus={show}
          onClick={readOnly ? show : onEdit}
          className={cn(
            "absolute bottom-0.5 right-0.5 size-2 rounded-full transition-opacity",
            has ? "bg-red-500/70 opacity-100" : "bg-secondary-gary/50 opacity-0 group-hover/cell:opacity-100 focus:opacity-100"
          )}
        />
      </PopoverAnchor>
      <PopoverContent
        side="right"
        align="start"
        sideOffset={6}
        onMouseEnter={show}
        onMouseLeave={hide}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="w-60 bg-white p-0 text-sm"
      >
        {has && (
          <div className="border-b border-light-dark px-3 py-2">
            <p className="font-semibold text-secondary">Comment:</p>
            <div
              className="prose prose-sm max-h-48 max-w-none overflow-auto text-secondary-gary [overflow-wrap:anywhere]"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(comment.html) }}
            />
          </div>
        )}
        {!readOnly && (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
            className="block w-full px-3 py-2 text-left text-sky-700 hover:bg-light"
          >
            Edit Comment
          </button>
        )}
        {has && !readOnly && (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onReset();
            }}
            className="block w-full border-t border-light-dark px-3 py-2 text-left text-sky-700 hover:bg-light"
          >
            Reset Comments
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}
