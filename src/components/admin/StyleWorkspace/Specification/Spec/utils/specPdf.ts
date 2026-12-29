import { ISpecSheet } from "@/src/types/styleWorkspace";
import type { jsPDF } from "jspdf";
import { toJpeg } from "../../../utils/pdfImage";
import { createPdf, decorate, NAVY } from "../../../utils/pdfUtils";
import { filledSpecTable } from "./specFields";

type AutoTable = Awaited<ReturnType<typeof createPdf>>["autoTable"];

const IMG = 22; // mm, picture box in a row

type RGB = [number, number, number];

/**
 * Draws one spec sheet's filled rows/columns as a table starting at `startY`.
 * Shared by the Spec PDF and the tech pack (Supplier Request), which passes its
 * own top margin (header bar) and grey header row.
 */
export async function drawSpecTable(
  pdf: jsPDF,
  autoTable: AutoTable,
  sheet: ISpecSheet,
  startY: number,
  look: { top?: number; headFill?: RGB; headText?: RGB } = {}
) {
  const { sections, columns, withImage } = filledSpecTable(sheet);
  if (!sections.length) {
    pdf.setFontSize(9);
    pdf.setTextColor(110);
    pdf.text("No data entered yet.", 14, startY + 4);
    return;
  }

  const images = new Map<string, Awaited<ReturnType<typeof toJpeg>>>();
  if (withImage)
    for (const item of sections.flatMap((s) => s.items))
      if (item.image) images.set(item.id, await toJpeg(item.image));

  const head = ["Spec Item", ...(withImage ? ["Image"] : []), ...columns.map((c) => c.header)];
  const span = head.length;
  // Section header rows, then one row per item; `ids` maps body rows → item ids.
  const ids: (string | null)[] = [];
  const body = sections.flatMap((sec) => {
    ids.push(null, ...sec.items.map((i) => i.id));
    return [
      [{ content: `${sec.name} (${sec.items.length})`, colSpan: span, styles: { fillColor: [241, 244, 249] as [number, number, number], fontStyle: "bold" as const } }],
      ...sec.items.map((i) => [i.specItem || "—", ...(withImage ? [""] : []), ...columns.map((c) => c.value(i))]),
    ];
  });

  autoTable(pdf, {
    startY,
    margin: { top: look.top ?? 12, left: 10, right: 10, bottom: 14 },
    theme: "grid",
    rowPageBreak: "avoid",
    styles: { fontSize: 8, cellPadding: 1.8, textColor: [33, 37, 41], valign: "top" },
    headStyles: { fillColor: look.headFill ?? NAVY, textColor: look.headText ?? 255, fontStyle: "bold" },
    columnStyles: withImage ? { 1: { cellWidth: IMG + 4 } } : {},
    head: [head],
    body,
    // Only rows with a picture get the picture's height.
    didParseCell: (data) => {
      const id = data.section === "body" ? ids[data.row.index] : null;
      if (id && images.get(id)) data.cell.styles.minCellHeight = IMG + 4;
    },
    didDrawCell: (data) => {
      if (!withImage || data.section !== "body" || data.column.index !== 1) return;
      const id = ids[data.row.index];
      const img = id ? images.get(id) : null;
      if (!img) return;
      const scale = Math.min(IMG / img.w, IMG / img.h);
      const [w, h] = [img.w * scale, img.h * scale];
      pdf.addImage(img.data, "JPEG", data.cell.x + (data.cell.width - w) / 2, data.cell.y + 2 + (IMG - h) / 2, w, h);
    },
  });
}

/** Spec sheet PDF (landscape): only rows and columns with data. */
export async function buildSpecSheetPdf(sheet: ISpecSheet, articleId: string) {
  const { pdf, autoTable } = await createPdf("landscape");
  pdf.setFontSize(15);
  pdf.setTextColor(...NAVY);
  pdf.text(`${sheet.name} · Style ${articleId}`, 10, 14);
  pdf.setFontSize(8);
  pdf.setTextColor(110);
  pdf.text(`${sheet.specType}${sheet.description ? ` · ${sheet.description}` : ""}`, 10, 19);
  await drawSpecTable(pdf, autoTable, sheet, 23);
  decorate(pdf, sheet.specType.toUpperCase(), `Style ${articleId}`);
  return pdf;
}
