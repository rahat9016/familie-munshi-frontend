"use client";

import { boxPieces } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import { Plus } from "lucide-react";
import { lineBoxes } from "../hooks/usePortfolioStore";
import { LineGridProps } from "../types";
import { twoDigits } from "../utils/portfolioData";
import LineBlock from "./LineBlock";

/** Inbound "Line | BOX": the branch's lines, their Boxes and all pieces in them. */
export default function LineGrid({ lines, boxes, onAddLine, ...actions }: LineGridProps) {
  const total = boxes.filter((b) => b.slot).reduce((s, b) => s + boxPieces(b), 0);

  return (
    <section data-testid="line-grid" className="overflow-hidden rounded-md border-2 border-amber-400 bg-white">
      <header className="flex items-stretch border-b-2 border-amber-400 bg-[#FBE3D6] text-base font-bold text-secondary-dark">
        <span className="w-24 border-r-2 border-amber-400 py-1.5 text-center">Line</span>
        <span className="flex-1 py-1.5 text-center">BOX</span>
        <span data-testid="box-total" className="flex min-w-16 items-center justify-center border-l-2 border-amber-400 bg-white text-lg text-emerald-600">
          {twoDigits(total)}
        </span>
      </header>
      {lines.map((line) => (
        <LineBlock
          key={line.id}
          line={line}
          boxes={lineBoxes(boxes, line.id)}
          onAddColumn={(side) => actions.onAddColumn(line, side)}
          onRefreshColumn={(side, column) => actions.onRefreshColumn(line, side, column)}
          onDeleteColumn={(side, column) => actions.onDeleteColumn(line, side, column)}
          onBoxAction={actions.onBoxAction}
          onSearch={() => actions.onSearch(line)}
          onManage={() => actions.onManage(line)}
          onDelete={() => actions.onDeleteLine(line)}
        />
      ))}
      <button
        type="button"
        aria-label="Add a line"
        onClick={onAddLine}
        className="m-1 flex size-6 cursor-pointer items-center justify-center rounded-sm border border-slate-400 bg-slate-200 hover:bg-slate-300"
      >
        <Plus className="size-4" />
      </button>
    </section>
  );
}
