"use client";

import { Button } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";
import { Check, CheckCircle2 } from "lucide-react";
import {
  activeExtraDimensions,
  overviewRowLabels,
  sizeCellKey,
} from "../../utils/sizeChartUtils";
import { SizesOverviewProps } from "./types";

/**
 * Size × (Length / Depth / Angle) matrix. Click a cell to drop / restore a
 * combination, click a row / column header to toggle the whole line.
 * Default size column is shaded darker.
 */
export default function SizesOverview({
  range,
  onToggleCell,
  onToggleMany,
  onApprove,
}: SizesOverviewProps) {
  const { selection, defaultSize } = range;
  const sizes = selection.Size;
  const rows = overviewRowLabels(selection);
  const dims = activeExtraDimensions(selection);
  const is1D = dims.length === 0;
  const enabled = new Set(range.enabledCells);
  const total = rows.length * sizes.length;
  const count = rows.reduce(
    (n, r) => n + sizes.filter((s) => enabled.has(sizeCellKey(s, r))).length,
    0
  );

  const lineToggle = (keys: string[]) => {
    const allOn = keys.every((k) => enabled.has(k));
    onToggleMany(keys, !allOn);
  };

  return (
    <section className="overflow-hidden rounded-lg border border-light-dark bg-white">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-light-dark bg-light/60 px-5 py-3">
        <div>
          <h2 className="text-base font-semibold text-secondary">
            Sizes Overview
          </h2>
          <p className="text-xs text-secondary-gary">
            {count} of {total} combinations selected · click a cell to toggle
          </p>
        </div>
        {range.approvedAt && (
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="size-3.5" /> Approved
          </span>
        )}
      </header>

      {sizes.length === 0 ? (
        <p className="p-10 text-center text-sm text-secondary-gary">
          Pick sizes in the <span className="font-medium">Size</span> box above
          to build the overview.
        </p>
      ) : (
        <div className="overflow-x-auto p-5">
          <table className="border-collapse text-sm">
            <thead>
              {!is1D && (
                <tr>
                  <th
                    rowSpan={2}
                    className="min-w-28 border border-light-dark bg-[#E3E8F2] px-3 py-2 text-left text-xs font-semibold text-secondary"
                  >
                    {dims.join(" / ")}
                  </th>
                  <th
                    colSpan={sizes.length}
                    className="border border-light-dark bg-[#E3E8F2] px-3 py-1.5 text-left text-xs font-semibold text-secondary"
                  >
                    Size
                  </th>
                </tr>
              )}
              <tr>
                {sizes.map((s) => (
                  <th
                    key={s}
                    className={cn(
                      "min-w-12 border border-light-dark px-2 py-1.5 text-center text-xs font-semibold",
                      s === defaultSize
                        ? "bg-secondary/80 text-white"
                        : "bg-[#E3E8F2] text-secondary"
                    )}
                  >
                    <button
                      type="button"
                      title={`Toggle ${s} in every row`}
                      onClick={() =>
                        lineToggle(rows.map((r) => sizeCellKey(s, r)))
                      }
                      className="w-full"
                    >
                      {s}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r || "single"}>
                  {!is1D && (
                    <th className="border border-light-dark bg-[#E3E8F2] px-3 py-1.5 text-left text-xs font-semibold text-secondary">
                      <button
                        type="button"
                        title={`Toggle every size for ${r}`}
                        onClick={() =>
                          lineToggle(sizes.map((s) => sizeCellKey(s, r)))
                        }
                        className="w-full text-left"
                      >
                        {r}
                      </button>
                    </th>
                  )}
                  {sizes.map((s) => {
                    const key = sizeCellKey(s, r);
                    const on = enabled.has(key);
                    return (
                      <td
                        key={key}
                        className={cn(
                          "h-10 border border-light-dark p-0 text-center",
                          s === defaultSize && "bg-secondary/5"
                        )}
                      >
                        <button
                          type="button"
                          aria-pressed={on}
                          aria-label={`${key} ${on ? "selected" : "not selected"}`}
                          onClick={() => onToggleCell(key, !on)}
                          className={cn(
                            "flex h-10 w-full items-center justify-center transition-colors",
                            on
                              ? "text-[#5098D5] hover:bg-[#5098D5]/10"
                              : "text-transparent hover:bg-light hover:text-secondary-gary/40"
                          )}
                        >
                          <Check className="size-4" strokeWidth={2.5} />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <footer className="flex items-center justify-end border-t border-light-dark px-5 py-3">
        <Button
          type="button"
          disabled={count === 0}
          onClick={onApprove}
          className="h-10 bg-[#5098D5] px-6 text-white hover:bg-[#3f86c2]"
        >
          {range.approvedAt ? "Re-approve" : "Approve"}
        </Button>
      </footer>
    </section>
  );
}
