"use client";

import CommentGrid, { CommentGridColumn, CommentGridGroup } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { ICellComment } from "@/src/types/common/cellComment";
import { useState } from "react";
import { toast } from "react-toastify";
import { CommentTarget } from "../types";

type GridRow = { id: string; cellComments?: Record<string, ICellComment> };

interface CostGridProps<T extends GridRow> {
  columns: CommentGridColumn<T>[];
  rows: T[];
  emptyMessage: string;
  groups?: CommentGridGroup[];
  groupOf?: (row: T) => string;
  onMove: (ids: string[], targetId: string, after: boolean) => void;
  onColumnMove: (key: string, targetKey: string, after: boolean) => void;
  onComment: (row: T, key: string, comment: ICellComment | null) => void;
  /** Row name in the Edit Comment title. */
  rowLabel: (row: T) => string;
  /** Approved quote: comments can be read, not changed; rows don't move. */
  readOnly: boolean;
  centerHeaders?: boolean;
}

/** Cost scenario table: column resize, ⋮ row drag and cell comments. */
export default function CostGrid<T extends GridRow>({
  columns,
  rows,
  emptyMessage,
  groups,
  groupOf,
  onMove,
  onColumnMove,
  onComment,
  rowLabel,
  readOnly,
  centerHeaders,
}: CostGridProps<T>) {
  const [commenting, setCommenting] = useState<CommentTarget>();
  const row = rows.find((r) => r.id === commenting?.id);

  return (
    <>
      <CommentGrid
        columns={columns}
        rows={rows}
        emptyMessage={emptyMessage}
        groups={groups}
        groupOf={groupOf}
        centerHeaders={centerHeaders}
        readOnlyComments={readOnly}
        onMove={readOnly ? undefined : onMove}
        onColumnMove={onColumnMove}
        onEditComment={(r, column) => setCommenting({ id: r.id, key: column.key, header: column.header })}
        onResetComment={(r, column) => {
          onComment(r, column.key, null);
          toast.info(`Comment removed from ${column.header}`);
        }}
      />
      {commenting && row && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${rowLabel(row)}`}
          initial={row.cellComments?.[commenting.key]}
          onSave={(c) => {
            onComment(row, commenting.key, commentText(c.html) || c.color ? c : null);
            toast.success("Comment saved");
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}
    </>
  );
}
