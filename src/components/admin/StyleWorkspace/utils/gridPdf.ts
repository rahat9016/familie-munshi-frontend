import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { createPdf, decorate, NAVY } from "./pdfUtils";

/** A CommentGrid as shown (same rows and column order) on landscape A4. */
export const buildGridPdf = async <T>(rows: T[], columns: CommentGridColumn<T>[], title: string, articleId: string) => {
  const { pdf, autoTable } = await createPdf("landscape");
  pdf.setFontSize(15);
  pdf.setTextColor(...NAVY);
  pdf.text(`${title} · Style ${articleId}`, 10, 14);

  const printed = columns.filter((c) => c.filterValue);
  autoTable(pdf, {
    startY: 19,
    margin: { top: 10, left: 10, right: 10, bottom: 14 },
    theme: "grid",
    rowPageBreak: "avoid",
    styles: { fontSize: 8, cellPadding: 1.8, textColor: [33, 37, 41] },
    headStyles: { fillColor: [80, 152, 213], textColor: 255, fontStyle: "bold" },
    columnStyles: Object.fromEntries(printed.map((c, i) => [i, { halign: c.align ?? "left" }])),
    head: [printed.map((c) => c.header)],
    body: rows.map((r) => printed.map((c) => [c.filterValue!(r)].flat().join(", "))),
  });

  decorate(pdf, title.toUpperCase(), `Style ${articleId}`);
  return pdf;
};
