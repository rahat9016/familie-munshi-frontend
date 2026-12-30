import type { jsPDF } from "jspdf";
import type { UserOptions } from "jspdf-autotable";
import { createPdf } from "../../../utils/pdfUtils";

export type RGB = [number, number, number];
export type AutoTable = Awaited<ReturnType<typeof createPdf>>["autoTable"];
export type Pair = [string, string];

/** Shown top-left in every page's header bar (client review 29.12.2026). */
export const BRAND = "FAMILIE MUNSHI";
export const INK: RGB = [33, 37, 41];
export const MUTED: RGB = [110, 116, 124];
export const ZEBRA: RGB = [243, 244, 246];
export const HEAD: RGB = [241, 242, 244];
export const GRID: RGB = [200, 203, 208];
/** Base size column of the POM table. */
export const BASE_FILL: RGB = [208, 211, 216];
const BAR: RGB = [217, 219, 223];
/** Peach chip beside a heading, as in the client's mark-ups. */
const TAG: RGB = [253, 224, 204];
export const MARGIN = 10;
/** Room kept free at the bottom for the page line and number. */
const FOOTER = 16;
const BAR_TOP = 9;

/** Header bar of a page: brand | style | sheet | state and date. */
export interface PageHead {
  article: string;
  title: string;
  right: string;
}

export interface PdfJpeg {
  data: string;
  w: number;
  h: number;
}

/** The small brand logo (transparent PNG, so it sits on the grey bar). */
export const loadLogo = () =>
  new Promise<string | null>((resolve) => {
    const img = new Image();
    img.onerror = () => resolve(null);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 96;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(null);
      ctx.drawImage(img, 0, 0, 96, 96);
      resolve(canvas.toDataURL("image/png"));
    };
    img.src = "/logo.png";
  });

// Characters the PDF's built-in Helvetica can write (WinAnsi); others (Polish, Czech, Bangla …) need the browser's fonts.
const WIN_ANSI = /^[\x00-\xFF\u0152\u0153\u0160\u0161\u0178\u017D\u017E\u0192\u02C6\u02DC\u2013\u2014\u2018-\u201A\u201C-\u201E\u2020-\u2022\u2026\u2030\u2039\u203A\u20AC\u2122]*$/;
const PT_TO_MM = 25.4 / 72;

/**
 * Text lines starting at baseline `y`, `lineH` mm apart, in the PDF's current
 * font, size and colour. Lines Helvetica can't encode are drawn by the browser
 * (canvas) and placed as a picture at the same spot.
 */
export const drawLines = (pdf: jsPDF, lines: string[], x: number, y: number, lineH: number) => {
  const size = pdf.getFontSize();
  const bold = pdf.getFont().fontStyle.includes("bold");
  lines.forEach((line, i) => {
    const base = y + i * lineH;
    if (WIN_ANSI.test(line)) return void pdf.text(line, x, base);
    const px = 8; // canvas px per mm
    const font = `${bold ? "bold " : ""}${size * PT_TO_MM * px}px Helvetica, Arial, "Noto Sans", sans-serif`;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(line).width) + 2;
    const h = Math.ceil(size * PT_TO_MM * px * 1.4);
    canvas.width = w;
    canvas.height = h;
    ctx.font = font;
    ctx.fillStyle = pdf.getTextColor();
    ctx.textBaseline = "alphabetic";
    ctx.fillText(line, 0, h * 0.75);
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", x, base - (h * 0.75) / px, w / px, h / px);
  });
};

/** Draw a picture centred inside a box, keeping its proportions. */
export const fitImage = (pdf: jsPDF, img: PdfJpeg, x: number, y: number, boxW: number, boxH: number) => {
  const scale = Math.min(boxW / img.w, boxH / img.h);
  const [w, h] = [img.w * scale, img.h * scale];
  pdf.addImage(img.data, "JPEG", x + (boxW - w) / 2, y + (boxH - h) / 2, w, h);
};

/**
 * Page layout of the supplier data package, after the client's Centric8 "Full WS"
 * sheets: document name above a grey header bar, black-ruled section headings,
 * zebra key/value tables, light grid tables and "Page x of n" at the bottom.
 */
export function createLayout(pdf: jsPDF, autoTable: AutoTable, { docTitle, logo }: { docTitle: string; logo: string | null }) {
  // Header of each page (index = page number - 1); pages added by a table inherit the one before.
  const heads: (PageHead & { h: number })[] = [];
  let current: PageHead & { h: number } = { article: "", title: "", right: "", h: 9 };
  let top = 0;
  let y = 0;
  let started = false;

  const W = () => pdf.internal.pageSize.getWidth();
  const H = () => pdf.internal.pageSize.getHeight();
  const width = () => W() - MARGIN * 2;
  const bottom = () => H() - FOOTER;
  const pageNo = () => pdf.getCurrentPageInfo().pageNumber;
  const finalY = () => (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  const columns = (w: number) => {
    const inner = w - MARGIN * 2;
    return { article: MARGIN + inner * 0.3, title: MARGIN + inner * 0.45, titleW: inner * 0.25, rightW: inner * 0.27 };
  };
  const barFont = () => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
  };
  const barHeight = (head: PageHead) => {
    barFont();
    const c = columns(W());
    const lines = Math.max(1, pdf.splitTextToSize(head.title, c.titleW).length, pdf.splitTextToSize(head.right, c.rightW).length);
    return Math.max(9, lines * 3.9 + 5.2);
  };

  /** Start a new page with this header bar. */
  const page = (head: PageHead, orientation: "portrait" | "landscape" = "portrait") => {
    if (!started) {
      started = true;
      // The document opens with one portrait page.
      if (orientation === "landscape") {
        pdf.addPage("a4", "landscape");
        pdf.deletePage(1);
      }
    } else pdf.addPage("a4", orientation);
    current = { ...head, h: barHeight(head) };
    heads[pageNo() - 1] = current;
    top = BAR_TOP + current.h + 6;
    y = top;
  };

  /** Next page (same header) when `need` mm don't fit any more. */
  const room = (need: number) => {
    if (y + need <= bottom()) return;
    pdf.addPage();
    heads[pageNo() - 1] = current;
    y = top;
  };

  /** Section title over a black rule; `tag` = a peach chip beside it (e.g. the image's colorway). */
  const heading = (text: string, tag?: string) => {
    room(20);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(...INK);
    pdf.text(text, MARGIN, y + 4);
    if (tag) {
      const x = MARGIN + pdf.getTextWidth(text) + 8;
      pdf.setFontSize(9.5);
      const w = Math.max(40, pdf.getTextWidth(tag) + 14);
      pdf.setFillColor(...TAG);
      pdf.roundedRect(x, y - 0.6, w, 6, 1, 1, "F");
      pdf.text(tag, x + w / 2, y + 3.8, { align: "center" });
      pdf.setFontSize(11);
    }
    pdf.setDrawColor(...INK);
    pdf.setLineWidth(0.6);
    pdf.line(MARGIN, y + 6, W() - MARGIN, y + 6);
    pdf.setLineWidth(0.2);
    y += 9.5;
  };

  /** Label/value tables side by side (2 on the cover, 3 on a size chart), grey every other row. */
  const keyValues = (sets: Pair[][], labelW = 36) => {
    const gap = 6;
    const w = (width() - gap * (sets.length - 1)) / sets.length;
    room(Math.min(Math.max(...sets.map((s) => s.length)) * 5.4, 70));
    const [startPage, startY] = [pageNo(), y];
    let [endPage, endY] = [startPage, startY];
    sets.forEach((body, i) => {
      if (!body.length) return;
      pdf.setPage(startPage);
      autoTable(pdf, {
        startY,
        theme: "plain",
        tableWidth: w,
        margin: { left: MARGIN + i * (w + gap), top, bottom: FOOTER },
        styles: { font: "helvetica", fontSize: 7.5, textColor: INK, cellPadding: { top: 1.3, bottom: 1.3, left: 1.6, right: 1.6 } },
        columnStyles: { 0: { fontStyle: "bold", cellWidth: labelW } },
        body,
        didParseCell: (d) => {
          if (d.row.index % 2 === 0) d.cell.styles.fillColor = ZEBRA;
        },
      });
      if (pageNo() > endPage || (pageNo() === endPage && finalY() > endY)) [endPage, endY] = [pageNo(), finalY()];
    });
    pdf.setPage(endPage);
    y = endY + 6;
  };

  /** A data table with light grid lines and a grey header row. */
  const grid = (options: UserOptions) => {
    autoTable(pdf, {
      theme: "grid",
      startY: y,
      rowPageBreak: "avoid",
      ...options,
      margin: { left: MARGIN, right: MARGIN, top, bottom: FOOTER, ...(options.margin as object) },
      styles: { font: "helvetica", fontSize: 7, textColor: INK, lineColor: GRID, lineWidth: 0.2, cellPadding: 1.4, valign: "top", ...options.styles },
      headStyles: { fillColor: HEAD, textColor: INK, fontStyle: "bold", lineColor: GRID, lineWidth: 0.2, ...options.headStyles },
      footStyles: { fillColor: [255, 255, 255], textColor: MUTED, fontStyle: "normal", fontSize: 6.5, lineColor: GRID, lineWidth: 0.2, ...options.footStyles },
    });
    y = finalY() + 6;
  };

  const chrome = (head: PageHead & { h: number }, i: number, n: number) => {
    const [w, h] = [W(), H()];
    const c = columns(w);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(...INK);
    pdf.text(pdf.splitTextToSize(docTitle, w - MARGIN * 2)[0] ?? "", MARGIN, 6.5);

    pdf.setFillColor(...BAR);
    pdf.rect(MARGIN, BAR_TOP, w - MARGIN * 2, head.h, "F");
    const baseline = BAR_TOP + 5.6;
    let x = MARGIN + 2;
    if (logo) {
      pdf.addImage(logo, "PNG", x, BAR_TOP + 1.2, 6.6, 6.6);
      x += 8.4;
    }
    barFont();
    pdf.setTextColor(...INK);
    pdf.text(BRAND, x, baseline);
    pdf.text(head.article, c.article, baseline);
    pdf.text(pdf.splitTextToSize(head.title, c.titleW), c.title, baseline);
    pdf.text(pdf.splitTextToSize(head.right, c.rightW), w - MARGIN - 2, baseline, { align: "right" });

    pdf.setDrawColor(215);
    pdf.setLineWidth(0.2);
    pdf.line(MARGIN, h - 11, w - MARGIN, h - 11);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8.5);
    pdf.text(`Page ${i} of ${n}`, w - MARGIN, h - 6.5, { align: "right" });
  };

  /** Header bar, document name and page number on every page; call once at the end. */
  const finish = () => {
    const n = pdf.getNumberOfPages();
    let last = heads[0] ?? current;
    for (let i = 1; i <= n; i++) {
      pdf.setPage(i);
      last = heads[i - 1] ?? last;
      chrome(last, i, n);
    }
  };

  return {
    pdf,
    autoTable,
    get y() {
      return y;
    },
    set y(value: number) {
      y = value;
    },
    get top() {
      return top;
    },
    W,
    H,
    width,
    bottom,
    finalY,
    page,
    room,
    heading,
    keyValues,
    grid,
    finish,
  };
}

export type TechPackLayout = ReturnType<typeof createLayout>;
