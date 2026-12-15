"use client";

import { Button } from "@/src/components/ui/button";
import { FileText, Printer } from "lucide-react";
import type { jsPDF } from "jspdf";
import { useState } from "react";
import { openPdf } from "../utils/openPdf";

/** PDF (opens in a new tab) and Print for one page or table. */
export default function PdfButtons({
  build,
  fileName,
  disabled = false,
}: {
  build: () => Promise<jsPDF>;
  fileName: string;
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const run = async (print: boolean) => {
    setBusy(true);
    await openPdf(build, fileName, print);
    setBusy(false);
  };
  return (
    <>
      <Button type="button" variant="outline" disabled={disabled || busy} onClick={() => void run(false)} className="h-11 gap-1.5">
        <FileText className="size-4" /> PDF
      </Button>
      <Button type="button" variant="outline" disabled={disabled || busy} onClick={() => void run(true)} className="h-11 gap-1.5">
        <Printer className="size-4" /> Print
      </Button>
    </>
  );
}
