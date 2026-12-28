"use client";

import { Button } from "@/src/components/ui/button";
import { ArrowLeft, Download, Printer } from "lucide-react";

/** The Cost Scenario PDF inside the page; Back returns to the Cost Scenario. */
export default function CostScenarioPdfView({
  url,
  title,
  fileName,
  onPrint,
  onBack,
}: {
  url: string;
  title: string;
  fileName: string;
  onPrint: () => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to cost scenario"
          title="Back to cost scenario"
          className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex-1">
          <p className="text-xs uppercase tracking-wide text-secondary-gary">Cost Scenario PDF</p>
          <h2 className="text-lg font-semibold text-secondary">{title}</h2>
        </div>
        <Button type="button" variant="outline" onClick={onPrint} className="h-10 gap-1.5">
          <Printer className="size-4" /> Print
        </Button>
        <Button type="button" variant="outline" asChild className="h-10 gap-1.5">
          <a href={url} download={fileName}>
            <Download className="size-4" /> Download
          </a>
        </Button>
      </div>
      {/* Fit the page width so the tables read without zooming. */}
      <iframe
        title={`${title} PDF`}
        src={`${url}#view=FitH&toolbar=1&navpanes=0`}
        className="h-[calc(100vh-9rem)] min-h-[40rem] w-full rounded-lg border border-light-dark bg-white"
      />
    </div>
  );
}
