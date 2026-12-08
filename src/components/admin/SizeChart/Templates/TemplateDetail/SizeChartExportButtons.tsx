"use client";

import { Button } from "@/src/components/ui/button";
import { FileDown, Loader2, Printer } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { getSizeChartState } from "../../hooks/useSizeChartStore";
import { SizeChartExportButtonsProps } from "./types";
import {
  buildSizeChartPdf,
  printPdf,
  sizeChartFileName,
} from "./utils/sizeChartPdf";

type Busy = "pdf" | "print" | null;

/** Size chart → download as PDF, or print (same layout for both). */
export default function SizeChartExportButtons({
  template,
  range,
}: SizeChartExportButtonsProps) {
  const [busy, setBusy] = useState<Busy>(null);

  const run = async (kind: Exclude<Busy, null>) => {
    // Inline edits save on blur — commit the focused cell, then read the
    // saved chart so the last typed value is included.
    (document.activeElement as HTMLElement | null)?.blur();
    const saved = getSizeChartState();
    const chart = saved.templates.find((t) => t.id === template.id) ?? template;
    const chartRange =
      saved.ranges.find((r) => r.id === chart.sizeRangeId) ?? range;
    setBusy(kind);
    try {
      const pdf = await buildSizeChartPdf(chart, chartRange);
      if (kind === "pdf") pdf.save(sizeChartFileName(chart));
      else printPdf(pdf);
    } catch {
      toast.error(
        kind === "pdf" ? "Could not create the PDF." : "Could not open printing."
      );
    } finally {
      setBusy(null);
    }
  };

  const btn =
    "h-9 gap-2 border border-light-dark bg-white px-3 text-secondary shadow-none hover:border-primary hover:bg-white hover:text-primary";

  return (
    <div className="flex gap-2">
      <Button
        type="button"
        disabled={!!busy}
        onClick={() => run("pdf")}
        title="Download the size chart as PDF"
        className={btn}
      >
        {busy === "pdf" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <FileDown className="size-4" />
        )}
        PDF
      </Button>
      <Button
        type="button"
        disabled={!!busy}
        onClick={() => run("print")}
        title="Print the size chart"
        className={btn}
      >
        {busy === "print" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Printer className="size-4" />
        )}
        Print
      </Button>
    </div>
  );
}
