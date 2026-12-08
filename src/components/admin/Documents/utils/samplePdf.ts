import { siteConfig } from "@/src/config/siteConfig";

interface SamplePdfSource {
  name: string;
  documentType: string;
  description: string;
  createdAt: string;
}

const PRIMARY: [number, number, number] = [240, 122, 28];
const TEXT: [number, number, number] = [33, 37, 41];
const MUTED: [number, number, number] = [108, 117, 125];

/**
 * Placeholder PDF for the built-in sample rows (they ship as metadata only),
 * so "open" and "download" can be tried before real files are uploaded.
 * Clearly marked as a sample; replaced as soon as a file is uploaded via Edit.
 */
export const createSamplePdf = async (doc: SamplePdfSource): Promise<string> => {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const width = pageW - margin * 2;
  const title = doc.name.replace(/\.[^.]+$/, "");

  pdf.setProperties({ title, subject: doc.documentType });

  // Header band
  pdf.setFillColor(...PRIMARY);
  pdf.rect(0, 0, pageW, 30, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.text(siteConfig.name.toUpperCase(), margin, 14);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text("Product Development · Documents", margin, 22);
  pdf.setFont("helvetica", "bold");
  pdf.text("SAMPLE", pageW - margin, 18, { align: "right" });

  // Title
  let y = 50;
  pdf.setTextColor(...TEXT);
  pdf.setFontSize(22);
  const titleLines = pdf.splitTextToSize(title, width);
  pdf.text(titleLines, margin, y);
  y += titleLines.length * 9 + 4;

  pdf.setDrawColor(...PRIMARY);
  pdf.setLineWidth(0.8);
  pdf.line(margin, y, margin + 30, y);
  y += 12;

  // Metadata
  const rows: [string, string][] = [
    ["Document type", doc.documentType],
    ["Revision", doc.description || "—"],
    ["Date", new Date(doc.createdAt).toLocaleDateString("en-GB")],
    ["File", doc.name],
  ];
  pdf.setFontSize(11);
  rows.forEach(([label, value]) => {
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(...MUTED);
    pdf.text(label, margin, y);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(...TEXT);
    const lines = pdf.splitTextToSize(value, width - 45);
    pdf.text(lines, margin + 45, y);
    y += lines.length * 6 + 3;
  });
  y += 8;

  // Note
  pdf.setFillColor(253, 242, 233);
  const note = pdf.splitTextToSize(
    "This is a sample document that comes with the demo data. Upload the real file with Edit on the Documents page and it replaces this page — opening and downloading then use the uploaded file.",
    width - 12
  );
  const noteH = note.length * 6 + 10;
  pdf.roundedRect(margin, y, width, noteH, 2, 2, "F");
  pdf.setFontSize(11);
  pdf.setTextColor(...TEXT);
  pdf.text(note, margin + 6, y + 9);

  // Footer
  pdf.setFontSize(9);
  pdf.setTextColor(...MUTED);
  pdf.text(`${siteConfig.name} · ${doc.documentType}`, margin, pageH - 12);
  pdf.text("Page 1 of 1", pageW - margin, pageH - 12, { align: "right" });

  return pdf.output("datauristring");
};
