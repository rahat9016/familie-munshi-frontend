"use client";

import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import { DimensionType, IGradingRow } from "@/src/types/sizeChart";
import { ArrowLeft, Bot, Layers, Ruler, SearchX } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  sizeChartActions,
  useSizeChartStore,
} from "../../hooks/useSizeChartStore";
import Thumb from "../../shared/Thumb";
import {
  allCellKeys,
  applySelection,
  compactApprovedLabel,
  dimensionalLabel,
  newId,
  nowIso,
  overviewRowLabels,
  SIZE_RANGE_ROUTE,
  sortByMaster,
} from "../../utils/sizeChartUtils";
import SelectSizesModal from "../SelectSizesModal";
import DimensionFields from "./DimensionFields";
import GradingTable from "./GradingTable";
import SizesOverview from "./SizesOverview";

/** One size range: pick dimensions → review overview → Approve → grade. */
export default function SizeRangeDetailPage({ rangeId }: { rangeId: string }) {
  const { ranges, sizes } = useSizeChartStore();
  const range = ranges.find((r) => r.id === rangeId);
  const [picking, setPicking] = useState<DimensionType>();

  const pickerSizes = useMemo(
    () => (picking ? sizes.filter((s) => s.dimensionType === picking) : []),
    [sizes, picking]
  );

  if (!range) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-light-dark bg-white p-16 text-center">
        <SearchX className="size-10 text-secondary-gary" />
        <p className="text-secondary">Size range not found.</p>
        <Link
          href={SIZE_RANGE_ROUTE}
          className="text-sm text-primary underline"
        >
          Back to size ranges
        </Link>
      </div>
    );
  }

  const update = sizeChartActions.updateRange.bind(null, range.id);

  const savePicked = (names: string[]) => {
    if (!picking) return;
    const ordered = sortByMaster(names, sizes, picking);
    update((r) => applySelection(r, picking, ordered));
    setPicking(undefined);
  };

  const toggleMany = (keys: string[], on: boolean) =>
    update((r) => {
      const set = new Set(r.enabledCells);
      keys.forEach((k) => (on ? set.add(k) : set.delete(k)));
      // Keep matrix order.
      const enabledCells = allCellKeys(r.selection).filter((k) => set.has(k));
      return { enabledCells, approvedAt: undefined };
    });

  const approve = () => {
    if (!range.selection.Size.includes(range.defaultSize)) {
      toast.error("Default size must be one of the selected sizes");
      return;
    }
    update((r) => {
      const approvedSizes = allCellKeys(r.selection).filter((k) =>
        r.enabledCells.includes(k)
      );
      // Make sure every overview row has a grading row.
      const have = new Set(r.rows.map((row) => row.label));
      const missing: IGradingRow[] = overviewRowLabels(r.selection)
        .filter((label) => !have.has(label))
        .map((label) => ({
          id: newId("gr"),
          label,
          aiConnect: false,
          values: {},
        }));
      return {
        approvedSizes,
        approvedAt: nowIso(),
        rows: [...r.rows, ...missing],
      };
    });
    toast.success(`"${range.name}" approved`);
  };

  const approvedLabel = compactApprovedLabel(range);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-lg border border-light-dark bg-white px-5 py-4 lg:flex-row lg:items-center">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href={SIZE_RANGE_ROUTE}
            aria-label="Back to size ranges"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-light-dark text-secondary-gary hover:text-primary"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <Thumb src={range.image} alt={range.name} className="size-12" />
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-secondary-gary">
              Size Range
            </p>
            <h1 className="truncate text-2xl font-semibold text-emerald-600">
              {range.name}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <span className="flex items-center gap-1.5 rounded-full bg-light px-3 py-1 text-xs font-medium text-secondary">
            <Ruler className="size-3.5" /> Default{" "}
            <b>{range.defaultSize || "—"}</b>
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-light px-3 py-1 text-xs font-medium text-secondary">
            <Layers className="size-3.5" />
            {dimensionalLabel(range.dimensional)}
          </span>
          <label className="flex cursor-pointer items-center gap-2 rounded-full border border-light-dark px-3 py-1 text-xs font-medium text-secondary">
            <Checkbox
              checked={range.grading}
              onCheckedChange={(v) => update({ grading: v === true })}
            />
            Auto grading
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-full border border-light-dark px-3 py-1 text-xs font-medium text-secondary">
            <Checkbox
              checked={range.aiPlug}
              onCheckedChange={(v) => update({ aiPlug: v === true })}
            />
            <Bot className="size-3.5" /> AI-Plug
          </label>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        {/* Dimensions */}
        <section className="rounded-lg border border-light-dark bg-white p-5">
          <h2 className="mb-1 text-base font-semibold text-secondary">
            Dimensions
          </h2>
          <p className="mb-4 text-xs text-secondary-gary">
            Text before “/” becomes the size header; Length / Depth / Angle add
            rows next to each size.
          </p>
          <DimensionFields selection={range.selection} onPick={setPicking} />

          <div className="mt-5 border-t border-light-dark pt-4">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm font-semibold text-secondary">
                Sizes
              </span>
              <span className="text-xs text-secondary-gary">
                {range.approvedSizes.length} approved
              </span>
            </div>
            <div className="min-h-11 rounded-lg border border-dashed border-light-dark bg-light/50 px-3 py-2.5 text-sm text-secondary">
              {approvedLabel || (
                <span className="text-secondary-gary/70">
                  Approve the overview to lock the final sizes.
                </span>
              )}
            </div>
            <p className="mt-2 text-[11px] text-secondary-gary">
              Changing any dimension resets the approval.
            </p>
          </div>
        </section>

        <SizesOverview
          range={range}
          onToggleCell={(key, on) => toggleMany([key], on)}
          onToggleMany={toggleMany}
          onApprove={approve}
        />
      </div>

      <GradingTable range={range} onRowsChange={(rows) => update({ rows })} />

      <div className="flex justify-end">
        <Button asChild variant="outline" className="h-10">
          <Link href={SIZE_RANGE_ROUTE}>Done</Link>
        </Button>
      </div>

      <SelectSizesModal
        dimension={picking}
        sizes={pickerSizes}
        selected={picking ? range.selection[picking] : []}
        onSave={savePicked}
        onClose={() => setPicking(undefined)}
      />
    </div>
  );
}
