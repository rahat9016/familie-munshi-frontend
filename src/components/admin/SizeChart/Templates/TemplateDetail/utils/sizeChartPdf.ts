import { siteConfig } from "@/src/config/siteConfig";
import { ISizeChartTemplate, ISizeRange } from "@/src/types/sizeChart";
import type { jsPDF } from "jspdf";
import type { CellDef, RowInput } from "jspdf-autotable";
import { rangeColumns } from "../../../utils/sizeChartUtils";

type RGB = [number, number, number];
const ORANGE: RGB = [240, 122, 28];
const NAVY: RGB = [31, 42, 68];
const HEAD: RGB = [227, 232, 242];
const BASE_FILL: RGB = [221, 225, 233];
const DIVIDER_FILL: RGB = [243, 244, 246];
const MUTED: RGB = [108, 117, 125];

const MARGIN = 10;

/** Brand logo shown in the PDF header (served from /public). */
const BRAND_LOGO = "/logo.png";

interface PdfImage {
  dataUrl: string;
  width: number;
  height: number;
}

/** Any data URL (stored as WebP) → JPEG on white, which jsPDF embeds everywhere. */
const toJpeg = (src: string) =>
  new Promise<PdfImage | null>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(null);
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      resolve({
        dataUrl: canvas.toDataURL("image/jpeg", 0.9),
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });

/** Fit an image inside a box, centered. */
const drawImage = (
  pdf: jsPDF,
  image: PdfImage,
  x: number,
  y: number,
  boxW: number,
  boxH: number
) => {
  const scale = Math.min(boxW / image.width, boxH / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  pdf.addImage(image.dataUrl, "JPEG", x + (boxW - w) / 2, y + (boxH - h) / 2, w, h);
};

const dash = (value?: string) => (value && value.trim()) || "—";

export const sizeChartFileName = (template: ISizeChartTemplate) =>
  `Size Chart - ${template.info.patternCode || template.name}`
    .replace(/[\\/:*?"<>|]+/g, "-")
    .concat(".pdf");

/**
 * Printable size chart: header info, images, then the POM table with one
 * column per size (base size shaded). Wide ranges switch to A3.
 */
export async function buildSizeChartPdf(
  template: ISizeChartTemplate,
  range?: ISizeRange,
  /** A style's own size chart: its number, state, status and all its pictures. */
  styleChart?: { state: string; status: string; images: string[] }
): Promise<jsPDF> {
  const title = styleChart ? template.info.patternCode : template.name;
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const sizes = rangeColumns(range);
  const base = range?.defaultSize ?? "";
  const lengths = range?.selection.Length ?? [];
  const hasLength = lengths.length > 0;

  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: sizes.length > 12 ? "a3" : "a4",
  });
  const pageW = pdf.internal.pageSize.getWidth();
  const contentW = pageW - MARGIN * 2;
  const finalY = () =>
    (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  pdf.setProperties({
    title: `Size Chart — ${title}`,
    subject: "Size Chart",
    creator: siteConfig.name,
  });

  // ── Brand (logo + name) + title ────────────────────────────────────
  const logo = await toJpeg(BRAND_LOGO);
  const LOGO_BOX = 20;
  if (logo) drawImage(pdf, logo, MARGIN, 7, LOGO_BOX, LOGO_BOX);
  const textX = logo ? MARGIN + LOGO_BOX + 4 : MARGIN;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(...ORANGE);
  pdf.text(siteConfig.name.toUpperCase(), textX, 11.5);
  pdf.setFontSize(15);
  pdf.setTextColor(...NAVY);
  pdf.text("SIZE CHART", textX, 18);
  pdf.setFontSize(10.5);
  pdf.text(title, textX, 24);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8.5);
  pdf.setTextColor(...MUTED);
  pdf.text(
    styleChart
      ? `Style ${template.info.style}${template.name ? ` · Template ${template.name}` : ""}`
      : `${template.category} · ${template.fit} · ${template.division}`,
    textX,
    29
  );
  pdf.text(
    [
      ...(styleChart ? [`State: ${styleChart.state}`] : []),
      `Status: ${styleChart?.status ?? template.status}`,
      `Units: ${template.unit}`,
    ],
    pageW - MARGIN,
    16,
    { align: "right" }
  );
  pdf.setDrawColor(...ORANGE);
  pdf.setLineWidth(0.6);
  pdf.line(MARGIN, 32, pageW - MARGIN, 32);

  // ── Images (left) + info grid (right) ──────────────────────────────
  const images = (
    await Promise.all(
      (styleChart?.images ?? [template.image, template.additionalImage])
        .filter((src): src is string => !!src)
        .map(toJpeg)
    )
  ).filter((img): img is PdfImage => !!img);

  const top = 36;
  // Many pictures get a row of their own above the details.
  const ownRow = images.length > 2;
  const imageBox = ownRow ? Math.min(46, (contentW - (images.length - 1) * 4) / images.length) : 46;
  images.forEach((img, i) => {
    const x = MARGIN + i * (imageBox + 4);
    pdf.setDrawColor(220);
    pdf.setLineWidth(0.2);
    pdf.rect(x, top, imageBox, imageBox);
    drawImage(pdf, img, x + 1, top + 1, imageBox - 2, imageBox - 2);
  });
  const infoX = images.length && !ownRow ? MARGIN + images.length * (imageBox + 4) : MARGIN;

  const { info } = template;
  const pairs: [string, string][] = [
    ["Size Chart", dash(info.patternCode)],
    ["Pattern", dash(info.pattern)],
    ["Style", dash(info.style)],
    ["Style Name", dash(info.styleName)],
    ["Branch", dash(info.branch)],
    ["Product Suppliers", dash(info.productSuppliers)],
    ["Size Range", dash(range?.name)],
    ["Base Size", dash(base)],
    ["Grade Rule Template", dash(info.gradeRuleTemplate)],
    ["Pattern Option", dash(info.patternOption)],
    ["Designer", dash(info.designer)],
    [styleChart ? "Developer" : "Technician", dash(info.technician)],
    ["Merchandiser", dash(info.merchandiser)],
    ["Pattern Maker", dash(info.patternMaker)],
    ["Description", dash(info.description)],
    ["Timeschedule Theme", dash(info.timescheduleTheme)],
  ];
  // Three label/value pairs per row.
  const infoRows: string[][] = [];
  for (let i = 0; i < pairs.length; i += 3) {
    infoRows.push(pairs.slice(i, i + 3).flat());
  }
  const labelStyle = { fontStyle: "bold" as const, textColor: MUTED, cellWidth: 30 };
  autoTable(pdf, {
    startY: ownRow ? top + imageBox + 3 : top,
    margin: { left: infoX, right: MARGIN },
    theme: "plain",
    styles: { fontSize: 8, cellPadding: { top: 1, bottom: 1, left: 1.5, right: 1.5 }, textColor: 30 },
    columnStyles: { 0: labelStyle, 2: labelStyle, 4: labelStyle },
    body: infoRows,
  });

  const notes = [
    ["GPR Description", template.gprDescription],
    ["Pattern Comment", info.patternComment],
    ["Revision Comment", info.revisionComment],
  ].filter(([, v]) => v?.trim());
  let y = Math.max(finalY(), images.length ? top + imageBox : 0) + 3;
  if (notes.length) {
    autoTable(pdf, {
      startY: y,
      margin: { left: MARGIN, right: MARGIN },
      theme: "plain",
      styles: { fontSize: 8, cellPadding: 1.2, textColor: 30 },
      columnStyles: { 0: { ...labelStyle, cellWidth: 34 } },
      body: notes,
    });
    y = finalY() + 3;
  }

  // ── POM table ──────────────────────────────────────────────────────
  const textCols = ["POM", "Description", "Special Description", "Comment"];
  const head = [...textCols, ...(hasLength ? ["Length"] : []), ...sizes];
  const totalCols = head.length;
  const firstSizeCol = textCols.length + (hasLength ? 1 : 0);
  const baseCol = sizes.indexOf(base) >= 0 ? firstSizeCol + sizes.indexOf(base) : -1;

  const body: RowInput[] = template.rows.map((row) => {
    if (row.kind === "divider") {
      const cell: CellDef = {
        content: dash(row.description),
        colSpan: totalCols,
        styles: { fontStyle: "bold", fillColor: DIVIDER_FILL, fontSize: 9 },
      };
      return [cell];
    }
    return [
      row.pomCode,
      row.description,
      row.specialDescription,
      row.comment,
      ...(hasLength ? [row.length ?? ""] : []),
      ...sizes.map((s) => row.values[s] ?? ""),
    ];
  });
  if (!body.length) {
    body.push([
      {
        content: "No POM rows yet.",
        colSpan: totalCols,
        styles: { halign: "center", textColor: MUTED },
      },
    ]);
  }

  // Text columns start at these widths; sizes share the rest (10–16 mm)
  // and any width still left goes to the three text columns.
  const fixed = { 0: 16, 1: 58, 2: 44, 3: 40 } as Record<number, number>;
  if (hasLength) fixed[4] = 14;
  const fixedW = Object.values(fixed).reduce((a, b) => a + b, 0);
  const sizeW = sizes.length
    ? Math.max(10, Math.min(16, (contentW - fixedW) / sizes.length))
    : 0;
  const spare = Math.max(0, contentW - fixedW - sizeW * sizes.length);
  fixed[1] += spare * 0.5;
  fixed[2] += spare * 0.25;
  fixed[3] += spare * 0.25;

  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN, right: MARGIN, top: 14, bottom: 14 },
    theme: "grid",
    head: [head],
    body,
    styles: {
      fontSize: 8,
      cellPadding: 1.5,
      lineColor: [210, 214, 222],
      lineWidth: 0.2,
      textColor: 30,
      valign: "middle",
    },
    headStyles: {
      fillColor: HEAD,
      textColor: NAVY,
      fontStyle: "bold",
      halign: "center",
    },
    columnStyles: Object.fromEntries(
      head.map((_, i) => [
        i,
        i < firstSizeCol
          ? { cellWidth: fixed[i], halign: i === 0 || i === 4 ? "center" : "left" }
          : { cellWidth: sizeW, halign: "center" },
      ])
    ),
    didParseCell: (data) => {
      if (data.column.index !== baseCol) return;
      if (data.section === "head") {
        data.cell.styles.fillColor = NAVY;
        data.cell.styles.textColor = 255;
      } else if (data.cell.colSpan === 1) {
        data.cell.styles.fillColor = BASE_FILL;
        data.cell.styles.fontStyle = "bold";
      }
    },
  });

  // ── Comments ───────────────────────────────────────────────────────
  if (info.comments.trim()) {
    autoTable(pdf, {
      startY: finalY() + 4,
      margin: { left: MARGIN, right: MARGIN, bottom: 14 },
      theme: "plain",
      styles: { fontSize: 8, cellPadding: 1.2, textColor: 30 },
      columnStyles: { 0: { ...labelStyle, cellWidth: 34 } },
      body: [["Comments", info.comments]],
    });
  }

  // ── Footer on every page ───────────────────────────────────────────
  const pages = pdf.getNumberOfPages();
  const pageH = pdf.internal.pageSize.getHeight();
  const printed = new Date().toLocaleDateString("en-GB");
  for (let i = 1; i <= pages; i++) {
    pdf.setPage(i);
    pdf.setFillColor(...ORANGE);
    pdf.rect(0, 0, pageW, 3, "F");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(...MUTED);
    pdf.text(`${siteConfig.name} · Size Chart · ${title}`, MARGIN, pageH - 6);
    pdf.text(`Printed ${printed}`, pageW / 2, pageH - 6, { align: "center" });
    pdf.text(`Page ${i} of ${pages}`, pageW - MARGIN, pageH - 6, { align: "right" });
  }

  return pdf;
}

let printFrame: HTMLIFrameElement | null = null;
let printUrl: string | null = null;

/**
 * Opens the browser print dialog for a PDF without leaving the page
 * (hidden iframe). Falls back to opening the PDF in a new tab.
 */
export const printPdf = (pdf: jsPDF) => {
  printFrame?.remove();
  if (printUrl) URL.revokeObjectURL(printUrl);

  const url = URL.createObjectURL(
    new Blob([pdf.output("arraybuffer")], { type: "application/pdf" })
  );
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText =
    "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  frame.onload = () => {
    // The PDF viewer needs a moment after load before it can print.
    setTimeout(() => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } catch {
        window.open(url, "_blank", "noopener");
      }
    }, 300);
  };
  frame.src = url;
  document.body.appendChild(frame);
  printFrame = frame;
  printUrl = url;
};
