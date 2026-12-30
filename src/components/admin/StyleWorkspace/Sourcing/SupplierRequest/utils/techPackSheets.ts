import CareSymbol from "@/src/components/admin/CareLabelInfo/shared/CareSymbol";
import { rangeColumns } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { CARE_LANGUAGES, careTextIn, ICareLabel } from "@/src/types/careLabel";
import { ISizeRange } from "@/src/types/sizeChart";
import {
  BOM_SECTIONS,
  IBomPlacement,
  ILabeledImage,
  ISpecSheet,
  IStyleBom,
  IStyleReview,
  IStyleSizeChart,
} from "@/src/types/styleWorkspace";
import type { CellDef, RowInput } from "jspdf-autotable";
import { createElement } from "react";
import { exportPages, rasterize } from "../../../Canvas/utils/canvasExport";
import { languageName } from "../../../Properties/utils/careInstructions";
import { productColorsOf } from "../../../Specification/Bom/utils/bomUtils";
import { drawSpecTable } from "../../../Specification/Spec/utils/specPdf";
import { translateComposition } from "../../../utils/fiberNames";
import { toJpeg } from "../../../utils/pdfImage";
import { dateTime } from "../../../utils/workspaceUtils";
import { BASE_FILL, drawLines, fitImage, GRID, HEAD, INK, MARGIN, MUTED, PageHead, Pair, PdfJpeg, RGB, TechPackLayout, ZEBRA } from "./techPackLayout";

const note = (L: TechPackLayout, text: string) => {
  L.pdf.setFont("helvetica", "normal");
  L.pdf.setFontSize(8.5);
  L.pdf.setTextColor(...MUTED);
  L.pdf.text(text, MARGIN, L.y + 4);
  L.y += 10;
};

const displaying = (count: number, colSpan: number): CellDef[] => [{ content: `Displaying ${count} result${count === 1 ? "" : "s"}`, colSpan }];

const chunk = <T,>(list: T[], size: number) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));

const hexToRgb = (hex: string): RGB | null => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** A tick like the client's sheets (the PDF font has no ✓). */
const drawCheck = (L: TechPackLayout, cx: number, cy: number) => {
  L.pdf.setDrawColor(...MUTED);
  L.pdf.setLineWidth(0.3);
  L.pdf.line(cx - 1.3, cy, cx - 0.4, cy + 0.9);
  L.pdf.line(cx - 0.4, cy + 0.9, cx + 1.4, cy - 1);
  L.pdf.setLineWidth(0.2);
};

// ── Cover sheet ────────────────────────────────────────────────────────

export interface TechPackColorway {
  colorway: string;
  name: string;
  pantone: string;
  standard: string;
  sustLabelOff: boolean;
  planSms: boolean;
  startDate: string;
  endDate: string;
  clearanceDate: string;
  active: boolean;
}

export interface CoverInput {
  head: PageHead;
  disclaimer: string;
  message: string;
  /** First Properties block (two columns), beside the main sketch on page 1. */
  properties: Pair[][];
  /** Further blocks on page 2, e.g. Packing Instructions. */
  more: { title: string; sets: Pair[][] }[];
  mainPicture?: ILabeledImage;
}

/** Page 1–2: disclaimer, properties and the main sketch (client p.1–2). */
export async function drawCover(L: TechPackLayout, { head, disclaimer, message, properties, more, mainPicture }: CoverInput) {
  const { pdf } = L;
  L.page(head);
  L.heading("Disclaimer Text");
  pdf.setFontSize(7.2);
  pdf.setTextColor(...INK);
  disclaimer
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean)
    .forEach((text, i) => {
      // The client's sheet sets the care label lines apart, in italics.
      pdf.setFont("helvetica", i === 0 ? "normal" : "italic");
      const lines = pdf.splitTextToSize(text, L.width());
      pdf.text(lines, MARGIN, L.y + 2.5);
      L.y += lines.length * 3.1 + (i === 0 ? 3.5 : 0.6);
    });
  pdf.setDrawColor(225);
  pdf.line(MARGIN, L.y + 1, MARGIN + L.width(), L.y + 1);
  L.y += 6;

  if (message.trim()) {
    L.heading("Message");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    const lines = pdf.splitTextToSize(message.trim(), L.width());
    pdf.text(lines, MARGIN, L.y + 2.5);
    L.y += lines.length * 3.5 + 5;
  }

  L.heading("Properties");
  L.keyValues(properties);

  if (mainPicture) {
    const img = await toJpeg(mainPicture.src);
    L.room(70);
    const [x, w] = [MARGIN, L.width()];
    pdf.setFillColor(...ZEBRA);
    pdf.rect(x, L.y, w, 6, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.setTextColor(...INK);
    pdf.text(mainPicture.label || "Main Sketch", x + 1.6, L.y + 4.2);
    const top = L.y + 7;
    const h = L.bottom() - top - 2;
    pdf.setDrawColor(...INK);
    pdf.setLineWidth(0.3);
    pdf.rect(x, top, w, h);
    pdf.setLineWidth(0.2);
    if (img) fitImage(pdf, img, x + 3, top + 3, w - 6, h - 6);
  }

  if (more.length) {
    L.page(head);
    for (const block of more) {
      L.heading(block.title);
      L.keyValues(block.sets);
    }
  }
}

export interface SampleRow {
  name: string;
  request: string;
  colorway: string;
  size: string;
  quantity: string;
  instructions: string;
  requestStatus: string;
  srStatus: string;
  planHandover: string;
}

/** Page 3: colorways and the requested samples (client p.3). */
export function drawColorwaysAndSamples(L: TechPackLayout, head: PageHead, colorways: TechPackColorway[], samples: SampleRow[]) {
  L.page(head);
  L.heading("Colorways");
  const flags = colorways.map((c) => [false, false, false, false, c.sustLabelOff, c.planSms, false, false, false, c.active]);
  L.grid({
    head: [["Colorway", "Color Marketing Name", "Color Reference", "Color Standard", "Sust Label Off", "Plan SMS", "Color Start Date", "Color End Date", "Stock Clearance Date", "Active"]],
    body: colorways.map((c) => [c.colorway, c.name, c.pantone, c.standard, "", "", c.startDate, c.endDate, c.clearanceDate, ""]),
    foot: [displaying(colorways.length, 10)],
    showFoot: "lastPage",
    styles: { fontSize: 7.5 },
    columnStyles: { 0: { fontStyle: "bold" }, 4: { halign: "center" }, 5: { halign: "center" }, 9: { halign: "center" } },
    didDrawCell: (d) => {
      if (d.section === "body" && flags[d.row.index]?.[d.column.index]) drawCheck(L, d.cell.x + d.cell.width / 2, d.cell.y + d.cell.height / 2);
    },
  });

  L.heading("Samples");
  const columns = ["Sample", "Supplier Request", "Colorway", "Size", "Requested Qty", "Special Instructions", "Sample Request Status", "SR Status", "Plan Handover Date"];
  const span = columns.length + 2;
  L.grid({
    // Data sheets belong to the request, not to one sample: their cells stay shaded (as on the client's sheet).
    head: [
      [...columns.map((c): CellDef => ({ content: c, rowSpan: 2 })), { content: "Data Sheets", colSpan: 2, styles: { halign: "center" } }],
      ["Data Sheet", "Type"],
    ],
    body: samples.length
      ? samples.map((s) => [s.name, s.request, s.colorway, s.size, s.quantity, s.instructions, s.requestStatus, s.srStatus, s.planHandover, "", ""])
      : [[{ content: "No requested samples.", colSpan: span, styles: { textColor: MUTED } }]],
    foot: [displaying(samples.length, span)],
    showFoot: "lastPage",
    styles: { fontSize: 7, cellPadding: 1.4 },
    headStyles: { fontSize: 6.8, valign: "middle" },
    columnStyles: {
      0: { cellWidth: 30, fontStyle: "bold" },
      1: { cellWidth: 18 },
      2: { cellWidth: 15 },
      3: { cellWidth: 9 },
      4: { cellWidth: 15, halign: "right" },
      5: { cellWidth: 36 },
      6: { cellWidth: 16 },
      7: { cellWidth: 16 },
      8: { cellWidth: 15, halign: "right" },
      9: { cellWidth: 10, fillColor: ZEBRA },
      10: { cellWidth: 10, fillColor: ZEBRA },
    },
  });
}

// ── Image data sheet ──────────────────────────────────────────────────

/** A labelled picture and the colorway of the image box it is in (Properties). */
export type SheetImage = ILabeledImage & { colorway?: string };

/** One labelled picture per page, its colorway beside the heading (client p.4–5, review 30.12.2026). */
export async function drawImageSheet(L: TechPackLayout, head: PageHead, images: SheetImage[]) {
  const { pdf } = L;
  const loaded = await Promise.all(images.map(async (i) => ({ label: i.label, colorway: i.colorway, img: await toJpeg(i.src) })));
  for (const { label, colorway, img } of loaded.length ? loaded : [{ label: "", colorway: undefined, img: null }]) {
    L.page(head);
    L.heading("Labeled Images", colorway ? `CW- ${colorway}` : undefined);
    const [x, y, w] = [MARGIN, L.y, L.width()];
    const h = L.bottom() - y - 2;
    const caption = 10;
    pdf.setDrawColor(...GRID);
    pdf.roundedRect(x, y, w, h, 1.5, 1.5);
    pdf.line(x, y + h - caption, x + w, y + h - caption);
    if (img) fitImage(pdf, img, x + 4, y + 4, w - 8, h - caption - 8);
    else {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(...MUTED);
      pdf.text("No pictures on this image data sheet yet.", x + w / 2, y + h / 2, { align: "center" });
    }
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.setTextColor(...INK);
    pdf.text(label || (img ? "No Name" : ""), x + 3, y + h - 3.6);
  }
}

// ── Spec data sheet ───────────────────────────────────────────────────

/** Spec details, then its filled items (client p.6). */
export async function drawSpecSheet(L: TechPackLayout, head: PageHead, spec: ISpecSheet | undefined, article: string) {
  L.page(head);
  if (!spec) return note(L, "This spec data sheet is no longer on the style.");
  L.keyValues([
    [
      ["Spec Data Sheet", spec.name],
      ["Article", article],
      ["Spec Type", spec.specType],
      ["Description", spec.description],
    ],
    [
      ["Revision Modified", dateTime(spec.modifiedAt)],
      ["Revision Modified By", spec.modifiedBy],
    ],
  ]);
  L.heading("Items");
  const last = () => (L.pdf as unknown as { lastAutoTable?: unknown }).lastAutoTable;
  const before = last();
  await drawSpecTable(L.pdf, L.autoTable, spec, L.y, { top: L.top, headFill: HEAD, headText: INK });
  // No rows → no table was drawn.
  L.y = last() !== before ? L.finalY() + 6 : L.y + 10;
}

// ── BOM ───────────────────────────────────────────────────────────────

export interface BomLookups {
  /** Pantone and swatch of a colour name or code from the colour libraries. */
  colorInfo: (color: string) => { pantone: string; hex: string } | undefined;
  /** Thumbnail of a library material. */
  materialImage: (code: string) => string | undefined;
}

type BomColumn = { header: string; value: (p: IBomPlacement) => string; w: number; right?: boolean };

const BOM_BASE: BomColumn[] = [
  { header: "Material Class", value: (p) => p.materialClass, w: 16 },
  { header: "Key Material Title", value: (p) => p.keyMaterial, w: 18 },
  { header: "Image", value: () => "", w: 15 },
  { header: "Product", value: (p) => p.materialCode, w: 19 },
];
const BOM_DETAIL: BomColumn[] = [
  { header: "Product Source", value: (p) => p.materialSource, w: 20 },
  { header: "Supplier Ref Code", value: (p) => p.supplierRefCode, w: 13 },
  { header: "Material Description", value: (p) => p.description, w: 27 },
  { header: "Composition Text", value: (p) => p.compositionText, w: 18 },
  { header: "Weight", value: (p) => p.weight, w: 9.5, right: true },
  { header: "Weight Unit", value: (p) => p.weightUnit, w: 10 },
  { header: "Qty", value: (p) => p.qty, w: 7, right: true },
  { header: "Common Size", value: (p) => p.commonSize, w: 12.5 },
  { header: "Size Unit of Measure", value: (p) => p.sizeUnit, w: 12.5 },
  { header: "Usage", value: (p) => p.usage, w: 16 },
];
const COLOR_W = 14;
const PANTONE_W = 18;
const IMG_H = 12;

/**
 * Placements grouped by BOM section with each colorway's colour (client p.7–10).
 * Two colorways fit beside the details, so the full BOM repeats for every
 * further two (review 30.12.2026).
 */
export async function drawBom(L: TechPackLayout, head: PageHead, bom: IStyleBom | undefined, lookups: BomLookups) {
  const { pdf } = L;
  L.page(head, "landscape");
  if (!bom) return note(L, "This BOM is no longer on the style.");

  const sections = BOM_SECTIONS.filter((s) => bom.sections.includes(s) || bom.placements.some((p) => p.section === s));
  const groups = sections.map((section) => ({ section, rows: bom.placements.filter((p) => p.section === section) }));
  const images = new Map<string, PdfJpeg>();
  for (const p of bom.placements) {
    const src = lookups.materialImage(p.materialCode);
    if (!src || images.has(p.materialCode)) continue;
    const img = await toJpeg(src);
    if (img) images.set(p.materialCode, img);
  }

  const parts = bom.colorways.length ? chunk(bom.colorways, 2) : [[]];
  const cols = [...BOM_BASE, ...BOM_DETAIL];
  for (const [part, colorways] of parts.entries()) {
    if (part > 0) L.page(head, "landscape");
    L.heading("Placements");
    const span = cols.length + colorways.length * 2;
    const rows: (IBomPlacement | null)[] = [];
    const body: RowInput[] = [];
    for (const { section, rows: placements } of groups) {
      rows.push(null);
      body.push([{ content: `${section} (${placements.length})`, colSpan: span, styles: { fillColor: ZEBRA, fontStyle: "bold" } }]);
      for (const p of placements) {
        const used = productColorsOf(p, bom.colorways);
        rows.push(p);
        body.push([
          ...cols.map((c) => c.value(p)),
          ...colorways.flatMap((cw) => (used.includes(cw) ? [p.colors[cw] ?? "", lookups.colorInfo(p.colors[cw] ?? "")?.pantone ?? ""] : ["—", ""])),
        ]);
      }
    }
    if (!body.length) body.push([{ content: "No placements yet.", colSpan: span, styles: { textColor: MUTED } }]);
    const swatch = (p: IBomPlacement | null, column: number) => {
      const i = column - cols.length;
      if (!p || i < 0 || i % 2) return null;
      const cw = colorways[i / 2];
      if (!productColorsOf(p, bom.colorways).includes(cw)) return null;
      return hexToRgb(lookups.colorInfo(p.colors[cw] ?? "")?.hex ?? "");
    };

    L.grid({
      head: [
        [
          ...cols.map((c): CellDef => ({ content: c.header, rowSpan: colorways.length ? 2 : 1 })),
          ...colorways.map((cw): CellDef => ({ content: cw, colSpan: 2, styles: { halign: "center", fontSize: 9.5, fontStyle: "bold" } })),
        ],
        ...(colorways.length ? [colorways.flatMap(() => ["Color", "Color Specification Pantone"])] : []),
      ],
      body,
      foot: [displaying(bom.placements.length, span)],
      showFoot: "lastPage",
      styles: { fontSize: 6.3, cellPadding: 1.2 },
      headStyles: { fontSize: 6.3, valign: "middle" },
      columnStyles: Object.fromEntries([
        ...cols.map((c, i) => [i, { cellWidth: c.w, halign: c.right ? ("right" as const) : ("left" as const) }]),
        ...colorways.flatMap((_, k) => [
          [cols.length + k * 2, { cellWidth: COLOR_W }],
          [cols.length + k * 2 + 1, { cellWidth: PANTONE_W }],
        ]),
      ]),
      didParseCell: (d) => {
        if (d.section !== "body") return;
        const p = rows[d.row.index];
        // Room for the material picture or a colour swatch.
        if (p && (images.has(p.materialCode) || colorways.some((_, k) => swatch(p, cols.length + k * 2)))) d.cell.styles.minCellHeight = IMG_H + 3;
      },
      didDrawCell: (d) => {
        if (d.section !== "body") return;
        const p = rows[d.row.index];
        if (!p) return;
        if (d.column.index === 2) {
          const img = images.get(p.materialCode);
          if (img) fitImage(pdf, img, d.cell.x + 1, d.cell.y + 1.5, d.cell.width - 2, IMG_H);
        }
        const rgb = swatch(p, d.column.index);
        if (rgb) {
          pdf.setFillColor(...rgb);
          pdf.rect(d.cell.x + 1.2, d.cell.y + 4.6, d.cell.width - 2.4, IMG_H - 3.5, "F");
        }
      },
    });
  }
}

/** Care symbols drawn off-screen and turned into PNGs (40 × 40 icon → 160 px). */
const careIcons = async (labels: ICareLabel[]) => {
  const [{ createRoot }, { flushSync }] = await Promise.all([import("react-dom/client"), import("react-dom")]);
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-99999px;top:0;color:#000";
  document.body.append(host);
  const root = createRoot(host);
  const out = new Map<string, string>();
  try {
    for (const l of labels) {
      flushSync(() => root.render(createElement(CareSymbol, { careType: l.careType, symbol: l.symbol, className: "" })));
      const svg = host.querySelector("svg");
      if (!svg) continue;
      const copy = svg.cloneNode(true) as SVGSVGElement;
      copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      copy.setAttribute("width", "160");
      copy.setAttribute("height", "160");
      copy.setAttribute("color", "#111111");
      // Standalone SVG pictures fall back to a serif font.
      copy.setAttribute("font-family", "Arial, Helvetica, sans-serif");
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 160;
      canvas.getContext("2d")?.drawImage(img, 0, 0, 160, 160);
      out.set(l.id, canvas.toDataURL("image/png"));
    }
  } finally {
    root.unmount();
    host.remove();
  }
  return out;
};

/** Languages of the BOM's Care & Composition → Translations; German + English when none is picked. */
export const bomLanguages = (bom: IStyleBom) => {
  const picked = [...new Set(bom.translations.map((l) => languageName(l, CARE_LANGUAGES)))];
  return picked.length ? picked : ["German", "English"];
};

/**
 * Composition and care labels of a BOM (client p.11): one composition box in
 * short codes, then one per translation language; every text care label in
 * each of those languages (review 30.12.2026).
 */
export async function drawCareComposition(L: TechPackLayout, head: PageHead, bom: IStyleBom, careLabels: ICareLabel[]) {
  const { pdf } = L;
  const labels = bom.careLabelIds.flatMap((id) => careLabels.filter((l) => l.id === id));
  if (!bom.compositions.length && !labels.length) return;
  const languages = bomLanguages(bom);
  L.page(head, "landscape");

  L.heading("Composition");
  if (!bom.compositions.length) note(L, "No composition selected.");
  else {
    const perRow = 3;
    const gap = 6;
    const boxW = Math.min(80, (L.width() - gap * (perRow - 1)) / perRow);
    pdf.setFontSize(8);
    const boxes = ["code", ...languages].map((lang) =>
      bom.compositions.map((c) => ({
        title: c.keyMaterial || "—",
        lines: pdf.splitTextToSize(translateComposition(c.compositionText, lang) || "—", boxW - 4) as string[],
      }))
    );
    const heightOf = (entries: (typeof boxes)[number]) => entries.reduce((h, e) => h + 4 + e.lines.length * 3.6 + 3, 3);
    for (const row of chunk(boxes, perRow)) {
      const boxH = Math.max(...row.map(heightOf));
      L.room(boxH + 4);
      row.forEach((entries, i) => {
        const x = MARGIN + i * (boxW + gap);
        pdf.setDrawColor(...GRID);
        pdf.setLineDashPattern([1, 1], 0);
        pdf.rect(x, L.y, boxW, boxH);
        pdf.setLineDashPattern([], 0);
        let y = L.y + 5;
        for (const e of entries) {
          pdf.setFont("helvetica", "bold");
          pdf.setTextColor(...INK);
          pdf.text(e.title, x + 2, y);
          pdf.setFont("helvetica", "normal");
          drawLines(pdf, e.lines, x + 2, y + 3.8, 3.6);
          y += 4 + e.lines.length * 3.6 + 3;
        }
      });
      L.y += boxH + 4;
    }
    L.y += 2;
  }

  L.heading("Care Labels");
  if (!labels.length) return note(L, "No care labels selected.");
  const icons = await careIcons(labels.filter((l) => l.purpose === "Icon"));
  const size = 22;
  let x = MARGIN;
  L.room(size + 4);
  for (const l of labels.filter((l) => icons.has(l.id))) {
    if (x + size > MARGIN + L.width()) {
      x = MARGIN;
      L.y += size + 4;
      L.room(size + 4);
    }
    pdf.addImage(icons.get(l.id)!, "PNG", x, L.y, size, size);
    x += size + 6;
  }
  if (icons.size) L.y += size + 6;

  // Text labels in three columns: name underlined, then its text in every language.
  const colW = (L.width() - 12) / 3;
  const texts = labels.filter((l) => l.purpose === "Text");
  for (const row of chunk(texts, 3)) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    const blocks = row.map((l) =>
      [...new Set(languages.map((lang) => careTextIn(l, lang).trim()).filter(Boolean))].flatMap((t) => pdf.splitTextToSize(t, colW) as string[])
    );
    const h = 5 + Math.max(...blocks.map((b) => b.length)) * 3.6 + 3;
    L.room(h);
    row.forEach((l, i) => {
      const bx = MARGIN + i * (colW + 6);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8);
      pdf.setTextColor(...INK);
      pdf.text(l.name, bx, L.y + 3);
      pdf.setDrawColor(...INK);
      pdf.line(bx, L.y + 3.7, bx + pdf.getTextWidth(l.name), L.y + 3.7);
      pdf.setFont("helvetica", "normal");
      drawLines(pdf, blocks[i], bx, L.y + 7.4, 3.6);
    });
    L.y += h;
  }
}

// ── Size chart ────────────────────────────────────────────────────────

export interface SizeChartContext {
  /** Article number (classification path + style). */
  article: string;
  collection: string;
  timeSchedule: string;
  deliveryMonth: string;
  branch: string;
  supplier: string;
  promoteStatus: string;
}

/** Size chart details and graded POMs, base size shaded (client p.12–13). */
export async function drawSizeChart(L: TechPackLayout, head: PageHead, chart: IStyleSizeChart | undefined, range: ISizeRange | undefined, ctx: SizeChartContext) {
  const { pdf } = L;
  L.page(head, "landscape");
  if (!chart) return note(L, "This size chart is no longer on the style.");
  const { info } = chart;

  // "Image" / "Additional Image" row, pictures below it when the chart has any (client p.12).
  const pictures = (await Promise.all(chart.images.filter(Boolean).map(toJpeg))).filter((i): i is PdfJpeg => !!i);
  const box = 34;
  ["Image", "Additional Image"].forEach((label, i) => {
    const x = MARGIN + i * (box + 4);
    pdf.setFillColor(...ZEBRA);
    pdf.rect(x, L.y, box, 5.5, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(...INK);
    pdf.text(label, x + 1.5, L.y + 3.8);
  });
  L.y += 7;
  if (pictures.length) {
    pictures.forEach((img, i) => {
      const x = MARGIN + i * (box + 4);
      pdf.setDrawColor(...GRID);
      pdf.rect(x, L.y, box, box);
      fitImage(pdf, img, x + 1, L.y + 1, box - 2, box - 2);
    });
    L.y += box + 4;
  }
  L.y += 2;

  L.keyValues(
    [
      [
        ["Article", ctx.article],
        ["Season", ctx.collection],
        ["Delivery Month", ctx.deliveryMonth],
        ["Timeschedule Theme", ctx.timeSchedule || info.timescheduleTheme],
        ["Style Name", info.styleName],
        ["Assigned Branch", ctx.branch || info.branch],
        ["Designated Supplier", ctx.supplier],
      ],
      [
        ["Size Chart Template", chart.templateName],
        ["Size Chart", chart.number],
        ["Description", info.description],
        ["Size Range", range?.name ?? ""],
        ["Base Size", range?.defaultSize ?? ""],
        ["Pattern Option", info.patternOption],
        ["Promote Status", ctx.promoteStatus],
      ],
      [
        ["Designer", info.designer],
        ["Engineer", info.technician],
        ["Pattern Maker", info.patternMaker],
        ["Merchandiser", info.merchandiser],
        ["Revision Comment", info.revisionComment],
        ["Comments", info.comments],
      ],
    ],
    32
  );

  L.heading("POMs");
  const sizes = rangeColumns(range).length ? rangeColumns(range) : [...new Set(chart.rows.flatMap((r) => Object.keys(r.values)))];
  const base = range?.defaultSize ?? "";
  const baseCol = sizes.indexOf(base) >= 0 ? 4 + sizes.indexOf(base) : -1;
  const span = 4 + sizes.length;
  const textW = { 0: 18, 1: 56, 2: 36, 3: 46 } as Record<number, number>;
  const sizeW = sizes.length ? Math.max(9, Math.min(16, (L.width() - 156) / sizes.length)) : 0;
  const body: RowInput[] = chart.rows.map((r) =>
    r.kind === "divider"
      ? [{ content: r.description || "—", colSpan: span, styles: { fillColor: ZEBRA, fontStyle: "bold" } }]
      : [r.pomCode, r.description, r.specialDescription, r.comment, ...sizes.map((s) => r.values[s] ?? "")]
  );
  if (!body.length) body.push([{ content: "No POM rows yet.", colSpan: span, styles: { textColor: MUTED } }]);

  L.grid({
    head: [["Dim", "Description", "Special Description", "Comment", ...sizes]],
    body,
    foot: [
      [
        { content: `Displaying ${chart.rows.filter((r) => r.kind === "pom").length} results`, colSpan: 4 },
        ...(sizes.length ? [{ content: `Units: ${chart.unit}    Grade Rule Template Display: Absolute`, colSpan: sizes.length, styles: { halign: "right" as const } }] : []),
      ],
    ],
    showFoot: "lastPage",
    styles: { fontSize: 8, valign: "middle" },
    columnStyles: Object.fromEntries([
      ...Object.entries(textW).map(([i, w]) => [i, { cellWidth: w, fontStyle: i === "0" ? ("bold" as const) : ("normal" as const) }]),
      ...sizes.map((_, i) => [4 + i, { cellWidth: sizeW, halign: "center" as const }]),
    ]),
    didParseCell: (d) => {
      if (d.column.index === baseCol && d.cell.colSpan === 1 && d.section !== "foot") d.cell.styles.fillColor = BASE_FILL;
      if (d.section === "head" && d.column.index >= 4) d.cell.styles.halign = "center";
    },
  });
}

// ── Comment sheet (style review) ──────────────────────────────────────

/** Soft light green of an approved comment once the style is free for production. */
const APPROVED_NOTE_FILL = "#E7F6EC";

export interface ReviewPrint {
  /** Approved comment + style "Free For Production": note boxes turn light green. */
  green: boolean;
}

/**
 * Each canvas page as the canvas's own PDF prints it (page, notes beside it —
 * review 30.12.2026), fitted under the tech pack header, which carries the
 * canvas header's article / comment / state.
 */
export async function drawReview(L: TechPackLayout, head: PageHead, review: IStyleReview | undefined, { green }: ReviewPrint) {
  if (!review?.canvas?.pages.length) {
    L.page(head);
    return note(L, review ? "No canvas comments yet." : "This comment sheet is no longer on the style.");
  }
  const { pdf } = L;
  // The page header already shows article, comment name and state, so the
  // canvas comes without its own grey band; the rest is the Canvas PDF page.
  const pages = await exportPages(review.canvas, null, { noteFill: green ? APPROVED_NOTE_FILL : undefined });
  for (const page of pages) {
    // Portrait or landscape, whichever shows the page bigger (≈ room under the header bar).
    const fit = (w: number, h: number) => Math.min(w / page.w, h / page.h);
    L.page(head, fit(277, 165) > fit(190, 250) ? "landscape" : "portrait");
    const scale = fit(L.width(), L.bottom() - L.y - 2);
    const [w, h] = [page.w * scale, page.h * scale];
    const x = MARGIN + (L.width() - w) / 2;
    pdf.addImage(await rasterize(page), "JPEG", x, L.y, w, h);
    pdf.setDrawColor(...GRID);
    pdf.rect(x, L.y, w, h);
    L.y += h + 4;
  }
}
