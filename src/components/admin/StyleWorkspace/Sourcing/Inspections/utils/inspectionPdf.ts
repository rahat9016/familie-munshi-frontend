import { commentText } from "@/src/components/shared/CellComment/commentColors";
import { IInspection, INSPECTION_CHECKS } from "@/src/types/styleWorkspace";
import { createPdf, decorate, NAVY } from "../../../utils/pdfUtils";
import { dateTime } from "../../../utils/workspaceUtils";
import { getImages } from "@/src/utils/imageStore";
import { bulkAcceptOf, hasFailedCheck, passedColorwaysOf, readyOf } from "./inspectionRules";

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
const PIC = 42; // picture box, mm
const PIC_GAP = 4;
const CAPTION = 5;

const readyLabel = (i: IInspection) => (hasFailedCheck(i) ? "Red" : readyOf(i));

const formatOf = (dataUrl: string) => (/^data:image\/png/i.test(dataUrl) ? "PNG" : "JPEG");

const bulkLabel = (i: IInspection) => {
  if (hasFailedCheck(i)) return "Red";
  const bulk = bulkAcceptOf(i);
  return bulk === "Accepted" ? "Green" : bulk === "Conditional" ? "Golden" : "";
};

/**
 * Quality checkpoints of the selected Article-PO-Colors, one after another,
 * on landscape A4 — the same blocks the Inspections page shows.
 */
export const buildInspectionPdf = async (inspections: IInspection[], scope: string) => {
  const { pdf, autoTable } = await createPdf("landscape");
  const finalY = () => (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  const pageH = pdf.internal.pageSize.getHeight();
  const pageW = pdf.internal.pageSize.getWidth();
  let y = 14;

  // Full-size pictures from the image store; the thumbnail stands in if one is missing.
  const ids = inspections.flatMap((i) => (i.images ?? []).map((img) => img.id)).filter(Boolean);
  const full = ids.length ? await getImages(ids).catch(() => ({}) as Record<string, string>) : {};

  pdf.setFontSize(15);
  pdf.setTextColor(...NAVY);
  pdf.text(`Inspections · ${scope}`, MARGIN, y);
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
      head: [["Inspection Date", "Inspected By", "Product Type", "Branch", "Supplier", "Colorway", "Sizes", "State", "Batch", "Passed Colorways (FGI)", "Wash Test", "Optical Test", "MSMT Test"]],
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
          passedColorwaysOf(ins).join(", ") || "—",
          ins.washTest || "—",
          ins.opticalTest || "—",
          ins.msmtTest || "—",
        ],
      ],
    });

    const results = [
      ...INSPECTION_CHECKS.map((c) => ins.checks[c] ?? ""),
      readyLabel(ins),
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

    // Pictures in a row of boxes under the block, each with its name.
    const pictures = ins.images ?? [];
    if (pictures.length) {
      const perRow = Math.max(1, Math.floor((pageW - 2 * MARGIN + PIC_GAP) / (PIC + PIC_GAP)));
      y += 4;
      if (y + 6 + PIC + CAPTION > pageH - 12) {
        pdf.addPage();
        y = 14;
      }
      pdf.setFontSize(9);
      pdf.setTextColor(...NAVY);
      pdf.text("Pictures", MARGIN, y);
      y += 3;
      pictures.forEach((img, n) => {
        const col = n % perRow;
        if (col === 0 && n > 0) y += PIC + CAPTION + PIC_GAP;
        if (col === 0 && y + PIC + CAPTION > pageH - 12) {
          pdf.addPage();
          y = 14;
        }
        const x = MARGIN + col * (PIC + PIC_GAP);
        const src = full[img.id] ?? img.thumbnail;
        pdf.setDrawColor(220, 220, 220);
        pdf.rect(x, y, PIC, PIC);
        try {
          const { width, height } = pdf.getImageProperties(src);
          const scale = Math.min(PIC / width, PIC / height);
          const w = width * scale;
          const h = height * scale;
          pdf.addImage(src, formatOf(src), x + (PIC - w) / 2, y + (PIC - h) / 2, w, h);
        } catch {
          pdf.setFontSize(7);
          pdf.setTextColor(150, 150, 150);
          pdf.text("Picture unavailable", x + 2, y + PIC / 2);
        }
        pdf.setFontSize(7);
        pdf.setTextColor(33, 37, 41);
        const caption = pdf.splitTextToSize(img.name || `Picture ${n + 1}`, PIC)[0] as string;
        pdf.text(caption, x, y + PIC + 3.5);
      });
      y += PIC + CAPTION;
    }
  });

  decorate(pdf, "INSPECTIONS", scope);
  return pdf;
};
