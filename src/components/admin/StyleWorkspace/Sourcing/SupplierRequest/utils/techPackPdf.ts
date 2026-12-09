import {
  IDataSheetRef,
  IGeneratedPdf,
  IMaterialCost,
  ISample,
  IStyleReview,
  ISupplierRequest,
} from "@/src/types/styleWorkspace";
import { ARTICLE_IMAGES, SELECTED_SIZES } from "../../../data/mockWorkspaceData";
import { createPdf, decorate, NAVY, ORANGE, storePdf } from "../../../utils/pdfUtils";
import { shortDate } from "../../../utils/workspaceUtils";
import { DISCLAIMER } from "./supplierRequestFormData";
import { noteText } from "../../../Canvas/utils/noteHtml";

interface TechPackInput {
  articleId: string;
  sr: ISupplierRequest;
  samples: ISample[];
  sheets: IDataSheetRef[];
  materials: IMaterialCost[];
  reviews: IStyleReview[];
}

/** Remote image → data URL; null when CORS or network blocks it. */
const loadImage = async (src: string) => {
  try {
    const blob = await (await fetch(src)).blob();
    return await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result as string);
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
};

/**
 * Data package PDF sent to the supplier: cover sheet, samples, then one
 * section per selected data sheet (PDF p.27–28).
 */
export async function buildTechPackPdf({ articleId, sr, samples, sheets, materials, reviews }: TechPackInput): Promise<IGeneratedPdf> {
  const { pdf, autoTable } = await createPdf();
  const finalY = () => (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  const heading = (text: string, y = 16) => {
    pdf.setFontSize(14);
    pdf.setTextColor(...NAVY);
    pdf.text(text, 14, y);
    pdf.setDrawColor(...ORANGE);
    pdf.line(14, y + 2, 196, y + 2);
  };

  // Cover sheet
  if (sr.includeCoverSheet) {
    heading(`${articleId} · ${sr.dataPackageTemplate} - ${articleId}: ${sr.supplier}`, 18);
    autoTable(pdf, {
      startY: 26,
      theme: "grid",
      styles: { fontSize: 9 },
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 55 } },
      body: [
        ["Supplier Request", sr.name],
        ["SR Type", sr.srType],
        ["Supplier Request Template", sr.template],
        ["Data Package Template", sr.dataPackageTemplate],
        ["Supplier", sr.supplier],
        ["Requester", sr.requester || "—"],
        ["SR Recipient", sr.recipient || "—"],
        ["SR Due Date", shortDate(sr.dueDate) || "—"],
        ["Data Sheets", sheets.map((s) => s.name).join(", ") || "—"],
      ],
    });
    let y = finalY() + 10;
    pdf.setFontSize(11);
    pdf.setTextColor(...NAVY);
    pdf.text("Message", 14, y);
    pdf.setFontSize(9);
    pdf.setTextColor(60);
    const msg = pdf.splitTextToSize(sr.coverMessage || "—", 182);
    pdf.text(msg, 14, y + 6);
    y += 12 + msg.length * 4;
    pdf.setFontSize(11);
    pdf.setTextColor(...NAVY);
    pdf.text("Disclaimer Text", 14, y);
    pdf.setFontSize(8.5);
    pdf.setTextColor(80);
    pdf.text(pdf.splitTextToSize(DISCLAIMER.join("\n\n"), 182), 14, y + 6);
  }

  // Samples
  if (samples.length) {
    if (sr.includeCoverSheet) pdf.addPage();
    heading("Samples");
    autoTable(pdf, {
      startY: 22,
      headStyles: { fillColor: NAVY },
      styles: { fontSize: 8 },
      head: [["Sample", "Type", "Color", "Size", "Qty", "Plan Handover", "Special Instructions"]],
      body: samples.map((s) => [s.name, s.type, s.colorway, s.size, s.quantity, shortDate(s.planHandoverDate), s.specialInstructions]),
    });
  }

  for (const sheet of sheets) {
    pdf.addPage();
    heading(`${sheet.type} · ${sheet.name}`);
    pdf.setFontSize(8);
    pdf.setTextColor(110);
    pdf.text(`Phase: ${sheet.phase || "—"}   State: ${sheet.state}   ${sheet.description}`, 14, 24);

    if (sheet.type === "Image Data Sheet") {
      let x = 14;
      for (const img of ARTICLE_IMAGES) {
        const data = await loadImage(img.src);
        if (data) pdf.addImage(data, "JPEG", x, 30, 58, 58);
        else pdf.rect(x, 30, 58, 58);
        pdf.setFontSize(7);
        pdf.text(pdf.splitTextToSize(img.label, 58), x, 93);
        x += 62;
      }
    } else if (sheet.type === "Style BOM") {
      autoTable(pdf, {
        startY: 30,
        headStyles: { fillColor: NAVY },
        styles: { fontSize: 7.5 },
        head: [["BOM Section", "Key Material", "Product", "Description", "Color", "Qty", "Wastage"]],
        body: materials.map((m) => [m.section, m.keyMaterial, m.product, m.description, m.color, m.qty, `${m.wastage}%`]),
      });
    } else if (sheet.type === "Size Chart") {
      autoTable(pdf, {
        startY: 30,
        headStyles: { fillColor: NAVY },
        styles: { fontSize: 8 },
        head: [["Dim", "Description", ...SELECTED_SIZES]],
        body: [
          ["0043", "waist", "38.3", "39.5", "40.8", "42.0", "43.3", "44.5"],
          ["0044", "waistband height", "4.2", "4.2", "4.2", "4.2", "4.2", "4.2"],
          ["0063", "hip distance from top edge", "17.0", "17.0", "17.0", "17.0", "17.0", "17.0"],
          ["0084", "bottom width", "16.0", "16.4", "16.8", "17.2", "17.6", "18.0"],
        ],
      });
    } else if (sheet.type === "Spec Data Sheet") {
      autoTable(pdf, {
        startY: 30,
        headStyles: { fillColor: NAVY },
        styles: { fontSize: 8 },
        head: [["Spec Item", "Stitch Comment 1", "Stitch Comment 2", "Stitch Comment 3"]],
        body: [
          ["neckline front", "", "", "x"],
          ["neckline c.b. / necktape", "", "x", ""],
          ["cuff setting seam", "", "", "x"],
          ["bottom hem", "x", "", ""],
        ],
      });
    } else {
      const review = reviews.find((r) => r.id === sheet.id);
      const lines =
        review?.canvas?.pages.flatMap((p, i) => [
          `Page ${i + 1}`,
          ...p.elements.filter((e) => e.text).map((e) => `• ${e.text}`),
          ...p.notes.map((n) => noteText(n.text)).filter(Boolean).map((t) => `Note: ${t}`),
        ]) ?? ["No canvas comments yet."];
      pdf.setFontSize(9);
      pdf.setTextColor(40);
      pdf.text(pdf.splitTextToSize(lines.join("\n"), 182), 14, 32);
    }
  }

  decorate(pdf, sr.dataPackageTemplate, `${articleId} · ${sr.name}`);
  return storePdf(pdf, `${articleId} ${sr.name} - ${sr.dataPackageTemplate}.pdf`.replace(/[\\/:*?"<>|']/g, ""));
}
