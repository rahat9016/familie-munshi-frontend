"use client";

import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CellCommentTrigger from "@/src/components/shared/CellComment/CellCommentTrigger";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { cn } from "@/src/lib/utils";
import { ICellComment } from "@/src/types/common/cellComment";
import { createContext, ReactNode, useContext, useState } from "react";

interface CommentContextValue {
  comments: Record<string, ICellComment>;
  readOnly: boolean;
  setComment: (key: string, comment: ICellComment | null) => void;
}

const CommentContext = createContext<CommentContextValue>({ comments: {}, readOnly: true, setComment: () => {} });
export const CommentProvider = CommentContext.Provider;

/** A box of the sheet with the corner dot: note + highlight color, like Material. */
export default function CommentBox({ id, label, className, children }: { id: string; label: string; className?: string; children: ReactNode }) {
  const { comments, readOnly, setComment } = useContext(CommentContext);
  const [editing, setEditing] = useState(false);
  const comment = comments[id];
  return (
    <div className={cn("group/cell relative min-h-9", className)} style={{ background: comment?.color || undefined }}>
      {children}
      <CellCommentTrigger
        comment={comment}
        readOnly={readOnly}
        onEdit={() => setEditing(true)}
        onReset={() => setComment(id, null)}
      />
      {editing && (
        <CommentModal
          context={label}
          initial={comment}
          onSave={(c) => {
            setComment(id, commentText(c.html) || c.color ? c : null);
            setEditing(false);
          }}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}
