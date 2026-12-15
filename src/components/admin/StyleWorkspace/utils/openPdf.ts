import type { jsPDF } from "jspdf";
import { toast } from "react-toastify";

/**
 * Shows a PDF in a new browser tab (`print` also opens the print dialog).
 * Call it straight from the click: browsers block tabs opened after an await.
 */
export const openPdf = async (build: () => Promise<jsPDF>, fileName: string, print = false) => {
  const tab = window.open("", "_blank");
  try {
    const pdf = await build();
    if (print) pdf.autoPrint();
    if (tab) {
      tab.location.href = String(pdf.output("bloburl"));
    } else {
      pdf.save(fileName.replace(/[\\/:*?"<>|]/g, "-"));
      toast.info("Pop-ups are blocked, so the PDF was downloaded instead.");
    }
  } catch {
    tab?.close();
    toast.error("Couldn't create the PDF");
  }
};
