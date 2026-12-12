import { commentText } from "@/src/components/shared/CellComment/commentColors";
import { IInspection, INSPECTION_CHECKS } from "@/src/types/styleWorkspace";
import { createPdf, decorate, NAVY } from "../../../utils/pdfUtils";
import { dateTime } from "../../../utils/workspaceUtils";
import { bulkAcceptOf, hasFailedCheck } from "./inspectionRules";

type RGB = [number, number, number];
const HEAD: RGB = [80, 152, 213];
const FILL: Record<string, RGB> = {
  Pass: [16, 185, 129],
  Marginal: [251, 191, 36],
  Fail: [244, 63, 94],
  Green: [16, 185, 129],
  Golden: [252, 211, 77],
  Red: [254, 205, 211],
};
const MARGIN = 10;

const bulkLabel = (i: IInspection) => {
  if (hasFailedCheck(i)) return "Red";
  const bulk = bulkAcceptOf(i);
  return bulk === "Accepted" ? "Green" : bulk === "Conditional" ? "Golden" : "";
};

/**
 * Quality checkpoints of the selected Article-PO-Colors, one after another,
 * on landscape A4 — the same blocks the Inspections page shows.
 */
export const buildInspectionPdf = async (inspections: IInspection[], articleId: string) => {
  const { pdf, autoTable } = await createPdf("landscape");
  const finalY = () => (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  const pageH = pdf.internal.pageSize.getHeight();
  let y = 14;

  pdf.setFontSize(15);
  pdf.setTextColor(...NAVY);
  pdf.text(`Inspections · Style ${articleId}`, MARGIN, y);
  y += 4;

  inspections.forEach((ins) => {
    // Keep a block's title with its first table.
    if (y > pageH - 70) {
      pdf.addPage();
      y = 10;
    }
    y += 8;
    pdf.setFontSize(12);
    pdf.setTextColor(...NAVY);
    pdf.text(`Quality checkpoints · ${ins.articlePoColor}`, MARGIN, y);

    autoTable(pdf, {
      startY: y + 3,
      margin: { left: MARGIN, right: MARGIN },
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 1.8, textColor: [33, 37, 41] },
      headStyles: { fillColor: HEAD, textColor: 255, fontStyle: "bold" },
      head: [["Inspection Date", "Inspected By", "Product Type", "Branch", "Supplier", "Colorway", "Sizes", "State", "Batch", "Wash Test", "Optical Test", "MSMT Test"]],
      body: [
        [
          dateTime(ins.date),
          ins.inspectedBy,
          ins.productType,
          ins.branch,
          ins.supplier,
          ins.colorway,
          ins.sizes,
          ins.state,
          ins.batch,
          ins.washTest || "—",
          ins.opticalTest || "—",
          ins.msmtTest || "—",
        ],
      ],
    });

    const results = [
      ...INSPECTION_CHECKS.map((c) => ins.checks[c] ?? ""),
      ins.readyToShip ? "Green" : "",
      bulkLabel(ins),
    ];
    autoTable(pdf, {
      startY: finalY() + 3,
      margin: { left: MARGIN, right: MARGIN },
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 2, halign: "center", valign: "middle", minCellHeight: 9 },
      headStyles: { fillColor: HEAD, textColor: 255, fontStyle: "bold" },
      head: [[...INSPECTION_CHECKS, "Ready to Ship", "Bulk Accept"]],
      body: [results.map((r) => r || "—")],
      didParseCell: (data) => {
        if (data.section !== "body") return;
        const fill = FILL[results[data.column.index]];
        if (fill) {
          data.cell.styles.fillColor = fill;
          data.cell.styles.fontStyle = "bold";
          data.cell.styles.textColor = results[data.column.index] === "Marginal" || results[data.column.index] === "Golden" || results[data.column.index] === "Red" ? [33, 37, 41] : 255;
        }
      },
    });

    const notes: string[][] = [];
    if (ins.comment?.trim()) notes.push(["Comment", ins.comment.trim()]);
    const bulkNote = bulkAcceptOf(ins) === "Conditional" && ins.bulkComment ? commentText(ins.bulkComment.html) : "";
    if (bulkNote) notes.push(["Bulk Accept details", bulkNote]);
    const pictures = (ins.images ?? []).map((i, n) => i.name || `Picture ${n + 1}`);
    if (pictures.length) notes.push(["Pictures", pictures.join(", ")]);
    if (notes.length) {
      autoTable(pdf, {
        startY: finalY() + 3,
        margin: { left: MARGIN, right: MARGIN },
        theme: "grid",
        styles: { fontSize: 8, cellPadding: 1.8 },
        columnStyles: { 0: { cellWidth: 40, fontStyle: "bold", fillColor: [245, 241, 236] } },
        body: notes,
      });
    }
    y = finalY() + 2;
  });

  decorate(pdf, "INSPECTIONS", `Style ${articleId}`);
  return pdf;
};
