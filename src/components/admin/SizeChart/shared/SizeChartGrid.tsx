"use client";

import CommentGrid, {
  CommentGridColumn,
} from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { ICellComment } from "@/src/types/common/cellComment";
import { useState } from "react";
import { toast } from "react-toastify";
import { sizeChartActions, SizeChartList } from "../hooks/useSizeChartStore";

type GridRow = { id: string; cellComments?: Record<string, ICellComment> };

/** Column key that never moves and always stays last. */
export const ACTIONS_KEY = "actions";

/**
 * Saved column order of one size chart list. "Actions" stays last; every
 * other column can be moved (Re-arrange menu or dragging a header).
 */
export function useGridColumns<T>(table: string, all: CommentGridColumn<T>[]) {
  const movable = all.filter((c) => c.key !== ACTIONS_KEY);
  const layout = useColumnOrder(table, movable.map((c) => c.key));
  const columns = [...layout.order, ACTIONS_KEY].flatMap((k) =>
    all.filter((c) => c.key === k)
  );
  const labels = Object.fromEntries(movable.map((c) => [c.key, c.header]));
  return { columns, labels, layout };
}

interface SizeChartGridProps<T extends GridRow> {
  list: SizeChartList;
  columns: CommentGridColumn<T>[];
  rows: T[];
  onColumnMove: (key: string, targetKey: string, after: boolean) => void;
  /** Row name shown in the Edit Comment title, e.g. "POM 0037". */
  rowLabel: (row: T) => string;
  emptyMessage: string;
}

/**
 * Size chart list grid: "All" filters, column resize, ⋮ row drag and cell
 * comments, all stored in the size chart store.
 */
export default function SizeChartGrid<T extends GridRow>({
  list,
  columns,
  rows,
  onColumnMove,
  rowLabel,
  emptyMessage,
}: SizeChartGridProps<T>) {
  const [commenting, setCommenting] = useState<{ id: string; key: string; header: string }>();
  const row = rows.find((r) => r.id === commenting?.id);

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-light-dark bg-white">
        <CommentGrid
          columns={columns}
          rows={rows}
          showCount
          emptyMessage={emptyMessage}
          onMove={(ids, targetId, after) =>
            sizeChartActions.moveRows(list, ids, targetId, after)
          }
          onColumnMove={onColumnMove}
          onEditComment={(r, column) =>
            setCommenting({ id: r.id, key: column.key, header: column.header })
          }
          onResetComment={(r, column) => {
            sizeChartActions.setCellComment(list, r.id, column.key, null);
            toast.info(`Comment removed from ${column.header}`);
          }}
        />
      </div>

      {commenting && row && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${rowLabel(row)}`}
          initial={row.cellComments?.[commenting.key]}
          onSave={(c) => {
            sizeChartActions.setCellComment(
              list,
              row.id,
              commenting.key,
              commentText(c.html) || c.color ? c : null
            );
            toast.success("Comment saved");
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}
    </>
  );
}
