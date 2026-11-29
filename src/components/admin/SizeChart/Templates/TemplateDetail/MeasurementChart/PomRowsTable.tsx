"use client";

import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { cn } from "@/src/lib/utils";
import { IMeasurementRow } from "@/src/types/sizeChart";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Copy,
  LayoutTemplate,
  Minus,
  Plus,
  Shapes,
  Trash2,
} from "lucide-react";
import InlineTextCell from "../../../shared/InlineTextCell";
import {
  applyCellChange,
  newId,
  rangeColumns,
} from "../../../utils/sizeChartUtils";
import { PomRowsTableProps } from "../types";

const iconBtn =
  "inline-flex size-7 items-center justify-center rounded-md text-secondary-gary transition-colors hover:bg-light hover:text-secondary disabled:opacity-30 disabled:hover:bg-transparent";

export const blankRow = (
  kind: IMeasurementRow["kind"] = "pom"
): IMeasurementRow => ({
  id: newId("mr"),
  kind,
  pomCode: "",
  description: kind === "divider" ? "New section" : "",
  specialDescription: "",
  comment: "",
  aiConnect: false,
  values: {},
});

/**
 * POM rows of the measurement chart. Size columns come from the template's
 * size range; the base size column is shaded and drives auto grading.
 */
export default function PomRowsTable({
  template,
  range,
  onRowsChange,
  onAddFromPom,
  onAddFromChart,
}: PomRowsTableProps) {
  const sizes = rangeColumns(range);
  const rows = template.rows;
  const base = range?.defaultSize ?? "";
  const grading = !!range?.grading;
  const pomCount = rows.filter((r) => r.kind === "pom").length;
  const totalCols = 6 + sizes.length;

  const patch = (
    id: string,
    fn: (r: IMeasurementRow) => Partial<IMeasurementRow>
  ) => onRowsChange(rows.map((r) => (r.id === id ? { ...r, ...fn(r) } : r)));

  const move = (index: number, dir: -1 | 1) => {
    const next = [...rows];
    const [item] = next.splice(index, 1);
    next.splice(index + dir, 0, item);
    onRowsChange(next);
  };

  const duplicate = (index: number) => {
    const copy = { ...structuredClone(rows[index]), id: newId("mr") };
    onRowsChange([...rows.slice(0, index + 1), copy, ...rows.slice(index + 1)]);
  };

  const remove = (id: string) => onRowsChange(rows.filter((r) => r.id !== id));
  const add = (kind: IMeasurementRow["kind"]) =>
    onRowsChange([...rows, blankRow(kind)]);

  const rowActions = (row: IMeasurementRow, i: number) => (
    <div className="flex items-center justify-end gap-0.5">
      <button
        type="button"
        title="Move up"
        disabled={i === 0}
        onClick={() => move(i, -1)}
        className={iconBtn}
      >
        <ArrowUp className="size-3.5" />
      </button>
      <button
        type="button"
        title="Move down"
        disabled={i === rows.length - 1}
        onClick={() => move(i, 1)}
        className={iconBtn}
      >
        <ArrowDown className="size-3.5" />
      </button>
      <button
        type="button"
        title="Duplicate"
        onClick={() => duplicate(i)}
        className={iconBtn}
      >
        <Copy className="size-3.5" />
      </button>
      <button
        type="button"
        title="Delete"
        onClick={() => remove(row.id)}
        className={cn(iconBtn, "hover:text-rose-500")}
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-lg border border-light-dark bg-white">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-light-dark px-5 py-3">
        <div>
          <h2 className="text-base font-semibold text-secondary">POMs</h2>
          <p className="text-xs text-secondary-gary">
            {grading && base
              ? `Auto grading from base size ${base} — edit the shaded column to re-grade a row.`
              : "Enter each measurement by hand."}
          </p>
        </div>
        {!sizes.length && (
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
            Size range has no sizes yet
          </span>
        )}
      </header>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-[#E3E8F2] text-xs font-semibold text-secondary">
              <th className="min-w-24 border border-light-dark px-3 py-2 text-left">
                POM
              </th>
              <th className="min-w-56 border border-light-dark px-3 py-2 text-left">
                Description
              </th>
              <th className="min-w-44 border border-light-dark px-3 py-2 text-left">
                Special Description
              </th>
              <th className="min-w-40 border border-light-dark px-3 py-2 text-left">
                Comment
              </th>
              <th className="w-24 border border-light-dark px-3 py-2 text-center">
                AI-Connect
              </th>
              {sizes.map((s) => (
                <th
                  key={s}
                  className={cn(
                    "min-w-16 border border-light-dark px-2 py-2 text-center",
                    s === base && "bg-secondary/80 text-white"
                  )}
                >
                  {s}
                </th>
              ))}
              <th className="w-36 border border-light-dark px-3 py-2 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={totalCols}
                  className="p-10 text-center text-sm text-secondary-gary"
                >
                  No POMs yet — use <b>+</b> below or “New from POM”.
                </td>
              </tr>
            )}
            {rows.map((row, i) =>
              row.kind === "divider" ? (
                <tr key={row.id} className="bg-light/70">
                  <td
                    colSpan={totalCols - 1}
                    className="border border-light-dark px-2 py-1"
                  >
                    <InlineTextCell
                      value={row.description}
                      placeholder="Section name, e.g. Pocket"
                      ariaLabel="Divider label"
                      className="text-base font-semibold"
                      onCommit={(v) =>
                        patch(row.id, () => ({ description: v }))
                      }
                    />
                  </td>
                  <td className="border border-light-dark px-2 py-1">
                    {rowActions(row, i)}
                  </td>
                </tr>
              ) : (
                <tr key={row.id} className="hover:bg-light/30">
                  <td className="border border-light-dark p-1">
                    {row.pomId ? (
                      <span className="block px-2 font-mono text-sm font-semibold text-primary">
                        {row.pomCode}
                      </span>
                    ) : (
                      <InlineTextCell
                        value={row.pomCode}
                        placeholder="No."
                        ariaLabel="POM number"
                        maxLength={20}
                        className="font-mono"
                        onCommit={(v) => patch(row.id, () => ({ pomCode: v }))}
                      />
                    )}
                  </td>
                  <td className="border border-light-dark p-1">
                    <InlineTextCell
                      value={row.description}
                      ariaLabel="Description"
                      maxLength={200}
                      onCommit={(v) =>
                        patch(row.id, () => ({ description: v }))
                      }
                    />
                  </td>
                  <td className="border border-light-dark p-1">
                    <InlineTextCell
                      value={row.specialDescription}
                      ariaLabel="Special description"
                      maxLength={200}
                      onCommit={(v) =>
                        patch(row.id, () => ({ specialDescription: v }))
                      }
                    />
                  </td>
                  <td className="border border-light-dark p-1">
                    <InlineTextCell
                      value={row.comment}
                      ariaLabel="Comment"
                      maxLength={200}
                      onCommit={(v) => patch(row.id, () => ({ comment: v }))}
                    />
                  </td>
                  <td className="border border-light-dark text-center">
                    <Checkbox
                      checked={row.aiConnect}
                      aria-label="AI connect"
                      onCheckedChange={(v) =>
                        patch(row.id, () => ({ aiConnect: v === true }))
                      }
                    />
                  </td>
                  {sizes.map((s) => (
                    <td
                      key={s}
                      className={cn(
                        "border border-light-dark p-1",
                        s === base ? "bg-secondary/10" : "bg-amber-50/60"
                      )}
                    >
                      <InlineTextCell
                        numeric
                        align="center"
                        placeholder=""
                        maxLength={10}
                        ariaLabel={`${row.pomCode || "Row"} ${s}`}
                        value={row.values[s] ?? ""}
                        onCommit={(v) =>
                          patch(row.id, (r) => ({
                            values: applyCellChange(r.values, sizes, s, v, {
                              grading,
                              defaultSize: base,
                            }),
                          }))
                        }
                      />
                    </td>
                  ))}
                  <td className="border border-light-dark px-2 py-1">
                    {rowActions(row, i)}
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-light-dark px-5 py-3">
        {/* Split button: + adds a blank row, arrow opens the menu */}
        <div className="flex">
          <Button
            type="button"
            onClick={() => add("pom")}
            className="h-9 gap-1.5 rounded-r-none bg-primary px-3 text-white hover:bg-primary/90"
          >
            <Plus className="size-4" /> Add row
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                aria-label="More ways to add"
                className="h-9 rounded-l-none border-l border-white/30 bg-primary px-2 text-white hover:bg-primary/90"
              >
                <ChevronDown className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52 bg-white">
              <DropdownMenuItem onSelect={onAddFromPom} className="gap-2">
                <Shapes className="size-4" /> New from POM
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onAddFromChart} className="gap-2">
                <LayoutTemplate className="size-4" /> New from Size Chart
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => add("divider")}
                className="gap-2"
              >
                <Minus className="size-4" /> New Divider
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <p className="text-xs text-secondary-gary">
          {pomCount} POM{pomCount === 1 ? "" : "s"} · Units:{" "}
          <b>{template.unit}</b> · Grade Rule Display:{" "}
          <b>{grading ? "Absolute (auto)" : "Manual"}</b>
        </p>
      </footer>
    </section>
  );
}
