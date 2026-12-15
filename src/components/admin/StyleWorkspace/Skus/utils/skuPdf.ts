import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { IStyleSku } from "@/src/types/styleWorkspace";
import { createPdf, decorate, NAVY } from "../../utils/pdfUtils";

/** The SKU table as shown (same rows and column order) on landscape A4. */
export const buildSkuPdf = async (
  skus: IStyleSku[],
  columns: CommentGridColumn<IStyleSku>[],
  articleId: string
) => {
  const { pdf, autoTable } = await createPdf("landscape");
  pdf.setFontSize(15);
  pdf.setTextColor(...NAVY);
  pdf.text(`SKUs · Style ${articleId}`, 10, 14);

  const printed = columns.filter((c) => c.filterValue);
  autoTable(pdf, {
    startY: 19,
    margin: { top: 10, left: 10, right: 10, bottom: 14 },
    theme: "grid",
    rowPageBreak: "avoid",
    styles: { fontSize: 8, cellPadding: 1.8, textColor: [33, 37, 41] },
    headStyles: { fillColor: [80, 152, 213], textColor: 255, fontStyle: "bold" },
    columnStyles: Object.fromEntries(
      printed.map((c, i) => [i, { halign: c.align ?? "left" }])
    ),
    head: [printed.map((c) => c.header)],
    body: skus.map((s) => printed.map((c) => [c.filterValue!(s)].flat().join(", "))),
  });

  decorate(pdf, "SKUS", `Style ${articleId}`);
  return pdf;
};
