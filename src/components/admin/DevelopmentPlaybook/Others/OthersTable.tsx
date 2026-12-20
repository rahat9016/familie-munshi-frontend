"use client";

import CommentGrid, { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { IOtherOption } from "@/src/types/playbook";
import { ListPlus } from "lucide-react";
import PlaybookGridCard, { PlaybookGridCardProps } from "../shared/PlaybookGridCard";

interface OthersTableProps extends Omit<PlaybookGridCardProps, "title" | "icon" | "searchPlaceholder" | "children"> {
  columns: CommentGridColumn<IOtherOption>[];
  rows: IOtherOption[];
  onMove: (ids: string[], targetId: string, after: boolean) => void;
  onColumnMove: (key: string, targetKey: string, after: boolean) => void;
  onEditComment: (row: IOtherOption, column: CommentGridColumn<IOtherOption>) => void;
  onResetComment: (row: IOtherOption, column: CommentGridColumn<IOtherOption>) => void;
}

/** Others card + comment grid (filters, row drag, cell comments). */
export default function OthersTable({
  columns,
  rows,
  onMove,
  onColumnMove,
  onEditComment,
  onResetComment,
  ...card
}: OthersTableProps) {
  return (
    <PlaybookGridCard title="Others" icon={<ListPlus />} searchPlaceholder="Search option, type or area..." {...card}>
      <CommentGrid
        columns={columns}
        rows={rows}
        emptyMessage="No options yet"
        showCount
        onMove={onMove}
        onColumnMove={onColumnMove}
        onEditComment={onEditComment}
        onResetComment={onResetComment}
      />
    </PlaybookGridCard>
  );
}
