"use client";

import CommentGrid, { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { ITimeSchedule } from "@/src/types/playbook";
import { CalendarClock } from "lucide-react";
import PlaybookGridCard, { PlaybookGridCardProps } from "../shared/PlaybookGridCard";

interface MilestonesTableProps
  extends Omit<PlaybookGridCardProps, "title" | "icon" | "searchPlaceholder" | "children"> {
  columns: CommentGridColumn<ITimeSchedule>[];
  rows: ITimeSchedule[];
  onMove: (ids: string[], targetId: string, after: boolean) => void;
  onColumnMove: (key: string, targetKey: string, after: boolean) => void;
  onEditComment: (row: ITimeSchedule, column: CommentGridColumn<ITimeSchedule>) => void;
  onResetComment: (row: ITimeSchedule, column: CommentGridColumn<ITimeSchedule>) => void;
}

/** Time schedules card + comment grid (filters, row drag, cell comments). */
export default function MilestonesTable({
  columns,
  rows,
  onMove,
  onColumnMove,
  onEditComment,
  onResetComment,
  ...card
}: MilestonesTableProps) {
  return (
    <PlaybookGridCard
      title="Milestones"
      icon={<CalendarClock />}
      searchPlaceholder="Search schedule, type or description..."
      {...card}
    >
      <CommentGrid
        columns={columns}
        rows={rows}
        emptyMessage="No time schedules yet"
        showCount
        onMove={onMove}
        onColumnMove={onColumnMove}
        onEditComment={onEditComment}
        onResetComment={onResetComment}
      />
    </PlaybookGridCard>
  );
}
