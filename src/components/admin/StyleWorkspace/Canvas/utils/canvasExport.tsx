import { ICanvasDoc, ICanvasNote, ICanvasPage, PAPER_SIZES } from "@/src/types/styleWorkspace";
import { dateTime } from "../../utils/workspaceUtils";
import { CanvasPageHeader } from "../CanvasPage";
import CanvasElementView from "../CanvasElementView";
import { CanvasHeader } from "../types";
import { HEADER_H } from "./canvasDoc";
import { visualBox } from "./geometry";
import { noteHtml, noteText } from "./noteHtml";
import { safeLink } from "./textLayout";

/** Width of the notes printed beside a page (page units). */
const NOTES_W = 220;
/** Pixels per page unit in the PDF. */
const SCALE = 2;

// Exported pages stand alone, so the notes bring their own styles.
const NOTE_CSS = `
.n{font:11px/1.4 Arial,sans-serif;color:#1F2A44;overflow-wrap:anywhere;box-sizing:border-box;padding:10px}
.n *{box-sizing:border-box}
.n article{border:1px solid #CBD5E1;border-radius:4px;margin-bottom:8px;padding:6px}
.n header{font-size:9px;color:#64748B;margin-bottom:3px}
.n header b{color:#1F2A44}
.n p,.n h1,.n h2,.n h3,.n ul,.n ol{margin:0;min-height:1.2em}
.n h1{font-size:1.6em}.n h2{font-size:1.35em}.n h3{font-size:1.15em}
.n ul,.n ol{padding-left:18px}
.n a{color:#0369A1}
`;

const printable = (notes: ICanvasNote[]) => notes.filter((n) => noteText(n.text));

/** Note boxes on a light green ground (approved comment, style free for production). */
const noteCss = (fill?: string) => (fill ? `${NOTE_CSS}.n article{background:${fill};border-color:#B7DFC2}` : NOTE_CSS);

function NotesColumn({ notes }: { notes: ICanvasNote[] }) {
  return (
    <div className="n" style={{ width: NOTES_W }}>
      {notes.map((n) => (
        <article key={n.id}>
          <header>
            <b>{n.author || "Note"}</b> {dateTime(n.createdAt)}
          </header>
          <div dangerouslySetInnerHTML={{ __html: noteHtml(n.text) }} />
        </article>
      ))}
    </div>
  );
}

/** `header` null = without the grey header band (the tech pack prints its own). */
function ExportPage({ page, paper, header, height, css }: { page: ICanvasPage; paper: { w: number; h: number }; header: CanvasHeader | null; height: number; css: string }) {
  const notes = printable(page.notes);
  const w = paper.w + (notes.length ? NOTES_W : 0);
  const top = header ? 0 : HEADER_H;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={w} height={height} viewBox={`0 0 ${w} ${height}`}>
      <style>{css}</style>
      <rect width={w} height={height} fill="#FFFFFF" />
      <svg width={paper.w} height={paper.h - top} viewBox={`0 ${top} ${paper.w} ${paper.h - top}`}>
        {header && <CanvasPageHeader paper={paper} header={header} />}
        {page.elements.map((el) => (
          <CanvasElementView key={el.id} el={el} />
        ))}
      </svg>
      {notes.length > 0 && (
        <foreignObject x={paper.w} y={0} width={NOTES_W} height={height}>
          <NotesColumn notes={notes} />
        </foreignObject>
      )}
    </svg>
  );
}

const toDataUrl = async (src: string) => {
  if (src.startsWith("data:")) return src;
  const blob = await (await fetch(src)).blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(blob);
  });
};

export interface ExportedPage {
  svg: string;
  w: number;
  h: number;
  links: { x: number; y: number; w: number; h: number; url: string }[];
}

/**
 * Every page as one self-contained SVG (pictures embedded, notes at the side).
 * `header` null leaves out the grey header band (the tech pack's own page header
 * shows the same article / name / state); `noteFill` colours the note boxes (the
 * tech pack's approved comments).
 */
export const exportPages = async (doc: ICanvasDoc, header: CanvasHeader | null, { noteFill }: { noteFill?: string } = {}): Promise<ExportedPage[]> => {
  const [{ createRoot }, { flushSync }] = await Promise.all([import("react-dom/client"), import("react-dom")]);
  const paper = PAPER_SIZES[doc.paper];
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-99999px;top:0";
  document.body.append(host);
  const root = createRoot(host);

  try {
    const out: ExportedPage[] = [];
    const css = noteCss(noteFill);
    const top = header ? 0 : HEADER_H;
    for (const page of doc.pages) {
      const notes = printable(page.notes);
      // Long notes make the page taller instead of being cut off.
      flushSync(() =>
        root.render(
          <>
            <style>{NOTE_CSS}</style>
            <NotesColumn notes={notes} />
          </>
        )
      );
      const height = notes.length ? Math.max(paper.h - top, Math.ceil(host.offsetHeight) + 12) : paper.h - top;
      flushSync(() => root.render(<ExportPage page={page} paper={paper} header={header} height={height} css={css} />));
      const svg = host.querySelector("svg")!.cloneNode(true) as SVGSVGElement;
      await Promise.all(
        Array.from(svg.querySelectorAll("image")).map(async (image) => {
          try {
            image.setAttribute("href", await toDataUrl(image.getAttribute("href") ?? ""));
          } catch {
            image.remove();
          }
        })
      );
      out.push({
        svg: new XMLSerializer().serializeToString(svg),
        w: paper.w + (notes.length ? NOTES_W : 0),
        h: height,
        links: page.elements.flatMap((el) => {
          const url = el.link ? safeLink(el.link) : "";
          const box = visualBox(el);
          return url ? [{ ...box, y: box.y - top, url }] : [];
        }),
      });
    }
    return out;
  } finally {
    root.unmount();
    host.remove();
  }
};

/** One exported page as a JPEG data URL. */
export const rasterize = async ({ svg, w, h }: ExportedPage) => {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = w * SCALE;
  canvas.height = h * SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.92);
};

/** The canvas as a PDF, one sheet per page. */
export const buildCanvasPdf = async (doc: ICanvasDoc, header: CanvasHeader, title: string) => {
  const [{ jsPDF }, pages] = await Promise.all([import("jspdf"), exportPages(doc, header)]);
  const orientation = (p: ExportedPage) => (p.w > p.h ? "landscape" : "portrait");
  const pdf = new jsPDF({ unit: "pt", format: [pages[0].w, pages[0].h], orientation: orientation(pages[0]) });
  for (const [i, p] of pages.entries()) {
    if (i) pdf.addPage([p.w, p.h], orientation(p));
    pdf.addImage(await rasterize(p), "JPEG", 0, 0, p.w, p.h);
    p.links.forEach((l) => pdf.link(l.x, l.y, l.w, l.h, { url: l.url }));
  }
  pdf.setProperties({ title });
  return pdf;
};

/** Open the browser's print dialog with every page. */
export const printCanvas = async (doc: ICanvasDoc, header: CanvasHeader) => {
  const pages = await exportPages(doc, header);
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.srcdoc = `<!doctype html><style>
@page{margin:8mm}
body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body>svg{display:block;width:100%;height:auto;max-height:97vh;break-after:page;break-inside:avoid}
body>svg:last-child{break-after:auto}
</style>${pages.map((p) => p.svg).join("")}`;
  await new Promise<void>((resolve) => {
    frame.onload = () => resolve();
    document.body.append(frame);
  });
  const win = frame.contentWindow;
  if (!win) throw new Error("Print window unavailable");
  win.onafterprint = () => frame.remove();
  win.focus();
  win.print();
};
