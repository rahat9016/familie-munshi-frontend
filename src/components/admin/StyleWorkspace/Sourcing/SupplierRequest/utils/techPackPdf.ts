import {
  IDataSheetRef,
  IGeneratedPdf,
  IMaterialCost,
  ISample,
  IStyleReview,
  ISpecSheet,
  ISupplierRequest,
} from "@/src/types/styleWorkspace";
import { SELECTED_SIZES } from "../../../data/mockWorkspaceData";
import { toJpeg } from "../../../utils/pdfImage";
import { createPdf, decorate, NAVY, ORANGE, storePdf } from "../../../utils/pdfUtils";
import { shortDate } from "../../../utils/workspaceUtils";
import { DISCLAIMER } from "./supplierRequestFormData";
import { noteText } from "../../../Canvas/utils/noteHtml";
import { drawSpecTable } from "../../../Specification/Spec/utils/specPdf";

interface TechPackInput {
  articleId: string;
  sr: ISupplierRequest;
  samples: ISample[];
  sheets: IDataSheetRef[];
  materials: IMaterialCost[];
  reviews: IStyleReview[];
  /** Spec data sheets of the style (Specification → Spec). */
  specSheets: ISpecSheet[];
  /** Pictures of the style (Properties). */
  pictures: { src: string; label: string }[];
}

/**
 * Data package PDF sent to the supplier: cover sheet, samples, then one
 * section per selected data sheet (PDF p.27–28).
 */
export async function buildTechPackPdf({ articleId, sr, samples, sheets, materials, reviews, specSheets, pictures }: TechPackInput): Promise<IGeneratedPdf> {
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
      for (const [i, img] of pictures.entries()) {
        const [x, y] = [14 + (i % 3) * 62, 30 + Math.floor((i % 9) / 3) * 74];
        if (i > 0 && i % 9 === 0) pdf.addPage();
        const image = await toJpeg(img.src);
        pdf.rect(x, y, 58, 58);
        if (image) {
          const scale = Math.min(58 / image.w, 58 / image.h);
          const [w, h] = [image.w * scale, image.h * scale];
          pdf.addImage(image.data, "JPEG", x + (58 - w) / 2, y + (58 - h) / 2, w, h);
        }
        pdf.setFontSize(7);
        pdf.text(pdf.splitTextToSize(img.label, 58), x, y + 63);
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
      // Only rows and columns with data entered (review of Spec 10.12.26).
      let y = 30;
      if (!specSheets.length) {
        pdf.setFontSize(9);
        pdf.setTextColor(110);
        pdf.text("No spec data sheets on this style yet.", 14, y + 4);
      }
      for (const spec of specSheets) {
        pdf.setFontSize(10);
        pdf.setTextColor(...NAVY);
        pdf.text(`${spec.specType} · ${spec.name}`, 14, y);
        await drawSpecTable(pdf, autoTable, spec, y + 3);
        y = finalY() + 10;
        if (y > 250) {
          pdf.addPage();
          y = 20;
        }
      }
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
