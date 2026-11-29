"use client";

import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import { cn } from "@/src/lib/utils";
import { IGradingRow } from "@/src/types/sizeChart";
import { Copy, Plus, Sparkles, Trash2 } from "lucide-react";
import InlineTextCell from "../../shared/InlineTextCell";
import {
  activeExtraDimensions,
  applyCellChange,
  newId,
  overviewRowLabels,
} from "../../utils/sizeChartUtils";
import { GradingTableProps } from "./types";

const iconBtn =
  "inline-flex size-8 items-center justify-center rounded-md text-secondary-gary transition-colors hover:bg-light hover:text-secondary";

/**
 * "Group to Size Chart Info": one numeric row per length (or a single row
 * for 1D). Typing in the default-size column re-grades the whole row.
 */
export default function GradingTable({
  range,
  onRowsChange,
}: GradingTableProps) {
  const sizes = range.selection.Size;
  const dims = activeExtraDimensions(range.selection);
  const hasLabel = dims.length > 0;
  const rows = range.rows;

  const update = (
    id: string,
    patch: (r: IGradingRow) => Partial<IGradingRow>
  ) => onRowsChange(rows.map((r) => (r.id === id ? { ...r, ...patch(r) } : r)));

  const addRow = (label = "") =>
    onRowsChange([
      ...rows,
      { id: newId("gr"), label, aiConnect: false, values: {} },
    ]);

  const generate = () =>
    onRowsChange(
      overviewRowLabels(range.selection).map((label) => ({
        id: newId("gr"),
        label,
        aiConnect: false,
        values: {},
      }))
    );

  const duplicate = (row: IGradingRow) => {
    const i = rows.findIndex((r) => r.id === row.id);
    const copy = { ...structuredClone(row), id: newId("gr") };
    onRowsChange([...rows.slice(0, i + 1), copy, ...rows.slice(i + 1)]);
  };

  return (
    <section className="overflow-hidden rounded-lg border border-light-dark bg-white">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-light-dark px-5 py-3">
        <div>
          <h2 className="text-base font-semibold text-secondary">
            Group to Size Chart Info
          </h2>
          <p className="text-xs text-secondary-gary">
            {range.grading ? (
              <>
                Auto grading on — change the{" "}
                <span className="font-semibold text-secondary">
                  {range.defaultSize || "default"}
                </span>{" "}
                value and every size shifts by the same amount.
              </>
            ) : (
              "Auto grading off — every value is entered by hand."
            )}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={!sizes.length}
          onClick={() => addRow()}
          className="h-9 gap-1.5 text-sm"
        >
          <Plus className="size-4" /> Add row
        </Button>
      </header>

      {!sizes.length ? (
        <p className="p-8 text-center text-sm text-secondary-gary">
          Select sizes first.
        </p>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 p-8 text-center">
          <p className="text-sm text-secondary-gary">
            No rows yet. Approve the overview or generate one row
            {hasLabel ? ` per ${dims.join(" / ").toLowerCase()}` : ""}.
          </p>
          <Button
            type="button"
            onClick={generate}
            className="h-9 gap-1.5 bg-primary text-white hover:bg-primary/90"
          >
            <Sparkles className="size-4" /> Generate rows
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-[#E3E8F2] text-xs font-semibold text-secondary">
                <th className="w-24 border border-light-dark px-3 py-2 text-left">
                  AI Connect
                </th>
                {hasLabel && (
                  <th className="min-w-24 border border-light-dark px-3 py-2 text-left">
                    {dims.join(" / ")}
                  </th>
                )}
                {sizes.map((s) => (
                  <th
                    key={s}
                    className={cn(
                      "min-w-16 border border-light-dark px-2 py-2 text-center",
                      s === range.defaultSize && "bg-secondary/80 text-white"
                    )}
                  >
                    {s}
                  </th>
                ))}
                <th className="w-24 border border-light-dark px-3 py-2 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="group">
                  <td className="border border-light-dark px-3 py-1.5">
                    <Checkbox
                      checked={row.aiConnect}
                      aria-label="AI connect"
                      onCheckedChange={(v) =>
                        update(row.id, () => ({ aiConnect: v === true }))
                      }
                    />
                  </td>
                  {hasLabel && (
                    <td className="border border-light-dark bg-[repeating-linear-gradient(135deg,transparent,transparent_4px,rgba(0,0,0,0.03)_4px,rgba(0,0,0,0.03)_8px)] p-1">
                      <InlineTextCell
                        value={row.label}
                        ariaLabel="Row label"
                        maxLength={20}
                        onCommit={(v) => update(row.id, () => ({ label: v }))}
                      />
                    </td>
                  )}
                  {sizes.map((s) => (
                    <td
                      key={s}
                      className={cn(
                        "border border-light-dark p-1",
                        s === range.defaultSize
                          ? "bg-secondary/10"
                          : "bg-amber-50/60"
                      )}
                    >
                      <InlineTextCell
                        numeric
                        align="center"
                        placeholder=""
                        maxLength={10}
                        ariaLabel={`${row.label || "Row"} ${s}`}
                        value={row.values[s] ?? ""}
                        onCommit={(v) =>
                          update(row.id, (r) => ({
                            values: applyCellChange(r.values, sizes, s, v, {
                              grading: range.grading,
                              defaultSize: range.defaultSize,
                            }),
                          }))
                        }
                      />
                    </td>
                  ))}
                  <td className="border border-light-dark px-2 py-1 text-right">
                    <button
                      type="button"
                      title="Duplicate row"
                      onClick={() => duplicate(row)}
                      className={iconBtn}
                    >
                      <Copy className="size-4" />
                    </button>
                    <button
                      type="button"
                      title="Delete row"
                      onClick={() =>
                        onRowsChange(rows.filter((r) => r.id !== row.id))
                      }
                      className={cn(iconBtn, "hover:text-rose-500")}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
