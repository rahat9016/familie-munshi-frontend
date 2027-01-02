"use client";

import { boxPieces } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import { IBranchBox, LINE_ROWS, LINE_SIDES, LineSide } from "@/src/types/branchBox";
import { cn } from "@/src/lib/utils";
import { Plus } from "lucide-react";
import CellMenu from "../CellMenu";
import { LineBlockProps } from "../types";

const columnsOf = (boxes: IBranchBox[], side: LineSide) =>
  [...new Set(boxes.filter((b) => b.slot?.side === side).map((b) => b.slot!.column))].sort((a, b) => a - b);

/**
 * One line: the right Boxes (Ra–Rd) above, the left ones (La–Ld) below.
 * "+" next to d adds a column of four Boxes; the ⋮ on a d Box refreshes or
 * deletes its column. A Box shows its pieces; click it for stock actions.
 */
export default function LineBlock({ line, boxes, onAddColumn, onRefreshColumn, onDeleteColumn, onBoxAction, onSearch, onManage, onDelete }: LineBlockProps) {
  return (
    <div data-testid={`line-${line.name}`} className="flex border-b-2 border-amber-400 last:border-b-0">
      <div className="relative flex w-24 shrink-0 items-center justify-center border-r-2 border-amber-400 bg-light">
        <CellMenu
          label={`Line ${line.name} actions`}
          className="absolute top-1 left-1 h-6"
          items={[
            { label: "Search Box", onSelect: onSearch },
            { label: "Box Management", onSelect: onManage },
            { label: "Line Delete", onSelect: onDelete, danger: true },
          ]}
        />
        <span className="text-4xl font-bold text-secondary-dark">{line.name}</span>
      </div>
      <div className="min-w-0 flex-1 overflow-x-auto py-1">
        {LINE_SIDES.map((side) => {
          const columns = columnsOf(boxes, side);
          return (
            <div key={side} className={cn(side === "L" && "mt-3")}>
              {LINE_ROWS.map((row) => (
                <div key={row} className="flex items-stretch">
                  <span className="flex w-9 shrink-0 items-center justify-center border border-amber-400 bg-emerald-50 text-xs font-bold text-emerald-700">
                    {side}
                    {row}
                  </span>
                  {columns.map((column) => {
                    const box = boxes.find((b) => b.slot?.side === side && b.slot.row === row && b.slot.column === column);
                    if (!box) return <span key={column} className="w-20 shrink-0 border border-amber-400" />;
                    const pieces = boxPieces(box);
                    return (
                      <span key={column} className="flex w-20 shrink-0 items-stretch border border-amber-400">
                        <CellMenu
                          label={box.code}
                          items={[
                            { label: "Put in", onSelect: () => onBoxAction(box, "PUT_IN") },
                            { label: "Customer return", onSelect: () => onBoxAction(box, "RETURN") },
                            { label: "Take out", onSelect: () => onBoxAction(box, "TAKE_OUT"), disabled: !pieces },
                            { label: "View", onSelect: () => onBoxAction(box, "VIEW") },
                          ]}
                        >
                          <button
                            type="button"
                            data-testid={`box-${box.code}`}
                            title={box.code}
                            className="flex-1 cursor-pointer text-center text-lg font-bold text-emerald-600 hover:bg-amber-50"
                          >
                            {pieces}
                          </button>
                        </CellMenu>
                        {row === "d" && (
                          <CellMenu
                            label={`Column ${side}${String(column).padStart(3, "0")} actions`}
                            items={[
                              { label: "Refresh", onSelect: () => onRefreshColumn(side, column) },
                              { label: "Delete", onSelect: () => onDeleteColumn(side, column), danger: true },
                            ]}
                          />
                        )}
                      </span>
                    );
                  })}
                  {row === "d" && (
                    <button
                      type="button"
                      aria-label={`Add ${side} boxes to line ${line.name}`}
                      onClick={() => onAddColumn(side)}
                      className="ml-0.5 flex size-5 cursor-pointer items-center justify-center self-end rounded-sm border border-slate-400 bg-slate-200 hover:bg-slate-300"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
