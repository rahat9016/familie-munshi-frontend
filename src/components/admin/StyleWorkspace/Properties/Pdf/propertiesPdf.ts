import { IStyleProperties, PickRow } from "@/src/types/styleProperties";
import { toJpeg } from "../../utils/pdfImage";
import { createPdf, decorate, NAVY, ORANGE } from "../../utils/pdfUtils";
import { IStyleMarketing } from "../hooks/useStyleMarketing";
import { careParagraph } from "../utils/careInstructions";

interface PropertiesPdfInput {
  articleId: string;
  p: IStyleProperties;
  /** The two columns of the sheet: label → value. */
  left: [string, string][];
  right: [string, string][];
  marketing: IStyleMarketing;
  ppr: string;
}

const pickNames = (p: IStyleProperties, row: PickRow) => (p.picks?.[row] ?? []).map((x) => x.name).join(", ");

/** Pictures, then the product info, then the marketing info. */
export const buildPropertiesPdf = async ({ articleId, p, left, right, marketing, ppr }: PropertiesPdfInput) => {
  const { pdf, autoTable } = await createPdf();
  const finalY = () => (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  let y = 14;
  const room = (height: number) => {
    if (y + height <= 280) return;
    pdf.addPage();
    y = 14;
  };
  const heading = (text: string) => {
    room(24);
    pdf.setFontSize(13);
    pdf.setTextColor(...NAVY);
    pdf.text(text, 12, y);
    pdf.setDrawColor(...ORANGE);
    pdf.line(12, y + 2, 198, y + 2);
    y += 7;
  };

  heading(`Style ${articleId}`);
  for (const set of p.imageSets) {
    const pictures = set.media.filter((m) => m.kind === "image");
    const images = (await Promise.all(pictures.map(async (m) => ({ m, jpeg: await toJpeg(m.src) })))).flatMap(({ m, jpeg }) => (jpeg ? [{ m, jpeg }] : []));
    if (!images.length) continue;
    const info = [set.colorway && `Colorway ${set.colorway}`, Number(set.discount) > 0 && `Sale ${set.discount}%`].filter(Boolean).join(" · ");
    if (info) {
      room(70);
      pdf.setFontSize(9);
      pdf.setTextColor(90);
      pdf.text(info, 12, y);
      y += 4;
    }
    images.forEach(({ m, jpeg }, i) => {
      const column = i % 3;
      if (column === 0) room(62);
      const scale = Math.min(58 / jpeg.w, 54 / jpeg.h);
      const [w, h] = [jpeg.w * scale, jpeg.h * scale];
      const x = 12 + column * 63;
      pdf.setDrawColor(220);
      pdf.rect(x, y, 60, 56);
      pdf.addImage(jpeg.data, "JPEG", x + (60 - w) / 2, y + (56 - h) / 2, w, h);
      pdf.setFontSize(7.5);
      pdf.setTextColor(90);
      pdf.text(m.label || "No Name", x, y + 59.5);
      if (column === 2 || i === images.length - 1) y += 64;
    });
    y += 5;
  }

  const table = { theme: "grid" as const, margin: { top: 14, left: 12, right: 12, bottom: 16 }, rowPageBreak: "avoid" as const };
  const styles = { fontSize: 8, cellPadding: 1.6, textColor: [33, 37, 41] as [number, number, number] };
  const label = { fontStyle: "bold" as const, fillColor: [245, 246, 248] as [number, number, number], cellWidth: 36 };

  heading("Product Info");
  autoTable(pdf, {
    ...table,
    startY: y,
    styles,
    columnStyles: { 0: label, 2: label },
    body: left.map((row, i) => [...row, ...(right[i] ?? ["", ""])]),
  });
  y = finalY() + 10;

  heading("Marketing Info");
  autoTable(pdf, {
    ...table,
    startY: y,
    styles,
    columnStyles: { 0: { ...label, cellWidth: 50 } },
    body: [
      ["Fabric Description", marketing.fabricDescription.join("\n")],
      ["Fabric Composition", marketing.fabricComposition.join("\n")],
      ["Handfeel", p.handfeel],
      ["Fabric Stability", p.fabricStability],
      ["Care Instructions", marketing.careByLanguage.map(careParagraph).join("\n")],
      ...p.details.map((d, i) => [`${i + 1}. ${d.question}`, d.answer]),
      ["Variations of this style", p.variations.join(", ")],
      ["Better Together", p.betterTogether.join(", ")],
      ["Recommendations", p.recommendations.join(", ")],
      ["Custom-Teamwear", p.customTeamwear],
      ["Custom-Teamwear (Sub Category)", pickNames(p, "teamwearSub")],
      ["Rent-a-Dress", p.rentADress],
      ["Rent-a-Dress (Sub Category)", pickNames(p, "rentSub")],
      ["Product Presentation (Parent Category)", pickNames(p, "presentationParent")],
      ["Product Presentation (Category)", pickNames(p, "presentationCategory")],
      ["Product Presentation (Sub Category)", pickNames(p, "presentationSub")],
      ["PPR", ppr],
      ["Golden-Draw", p.goldenDraw ? "Yes" : "No"],
      ["Promotional Header", p.promotionalHeader],
      ["Designed in", p.designedIn],
      ["Address", p.address],
    ],
  });

  decorate(pdf, "STYLE PROPERTIES", `Style ${articleId}`);
  return pdf;
};
