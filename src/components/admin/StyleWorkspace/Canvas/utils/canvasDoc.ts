import {
  CanvasElementKind,
  ICanvasDoc,
  ICanvasElement,
  ICanvasPage,
  PAPER_SIZES,
  PaperSize,
} from "@/src/types/styleWorkspace";
import { readImageFile } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";

export const HEADER_H = 26;
export const DEFAULT_STROKE = "#E11D48";

export const FONT_FAMILIES = ["Arial", "Georgia", "Courier New", "Verdana", "Times New Roman"];
export const FONT_SIZES = [10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48];
export const STROKE_WIDTHS = [1, 2, 3, 4, 6, 8];
export const ZOOMS = [50, 75, 100, 125, 150, 200];
export const SWATCHES = [
  "#E11D48",
  "#F07A1C",
  "#EAB308",
  "#16A34A",
  "#0284C7",
  "#7C3AED",
  "#1F2A44",
  "#6B7280",
  "#FFFFFF",
  "#000000",
];

export const newPage = (elements: ICanvasElement[] = []): ICanvasPage => ({
  id: newLocalId("pg"),
  elements,
  notes: [],
});

export const newDoc = (pages: ICanvasPage[] = [newPage()], paper: PaperSize = "A4"): ICanvasDoc => ({
  paper,
  pages,
  updatedAt: nowIso(),
});

export const makeElement = (
  kind: CanvasElementKind,
  box: Pick<ICanvasElement, "x" | "y" | "w" | "h">,
  extra: Partial<ICanvasElement> = {}
): ICanvasElement => ({
  id: newLocalId("el"),
  kind,
  rotation: 0,
  stroke: DEFAULT_STROKE,
  fill: "none",
  strokeWidth: 2,
  ...(kind === "text" || kind === "callout"
    ? {
        text: kind === "text" ? "Type your comment" : "",
        fontFamily: "Arial",
        fontSize: 14,
        textAlign: "left" as const,
        color: "#1F2A44",
      }
    : {}),
  ...(kind === "text" ? { stroke: "none" } : {}),
  ...box,
  ...extra,
});

const label = (text: string, x: number, y: number, w: number, extra: Partial<ICanvasElement> = {}) =>
  makeElement("text", { x, y, w, h: 26 }, { text, fontSize: 14, bold: true, ...extra });

/** Starting layouts offered by "Select a Template". */
export const CANVAS_TEMPLATES: { id: string; name: string; description: string; build: (paper: PaperSize) => ICanvasPage[] }[] = [
  {
    id: "blank",
    name: "Blank page",
    description: "One empty page.",
    build: () => [newPage()],
  },
  {
    id: "front-back",
    name: "Front / Back review",
    description: "Two framed areas for front and back photos with comment boxes.",
    build: (paper) => {
      const { w } = PAPER_SIZES[paper];
      const half = (w - 60) / 2;
      const frame = (x: number) =>
        makeElement("rect", { x, y: 70, w: half, h: 380 }, { stroke: "#94A3B8", strokeWidth: 1 });
      return [
        newPage([
          label("FRONT", 20, 40, half),
          label("BACK", 40 + half, 40, half),
          frame(20),
          frame(40 + half),
          label("Comments", 20, 470, w - 40),
          makeElement("rect", { x: 20, y: 500, w: w - 40, h: 280 }, { stroke: "#94A3B8", strokeWidth: 1 }),
        ]),
      ];
    },
  },
  {
    id: "fit",
    name: "Fit comment",
    description: "Photo area, measurement remarks and an approval line.",
    build: (paper) => {
      const { w } = PAPER_SIZES[paper];
      return [
        newPage([
          label("Fit photo", 20, 40, 260),
          makeElement("rect", { x: 20, y: 70, w: 300, h: 420 }, { stroke: "#94A3B8", strokeWidth: 1 }),
          label("Measurement remarks", 340, 40, w - 360),
          makeElement(
            "text",
            { x: 340, y: 70, w: w - 360, h: 420 },
            { text: "• Chest:\n• Length:\n• Sleeve:\n• Waist:", fontSize: 13 }
          ),
          label("Result:  ☐ Approved   ☐ Approved with comments   ☐ Rejected", 20, 520, w - 40, {
            bold: false,
          }),
        ]),
      ];
    },
  },
];

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export const bounds = (els: ICanvasElement[]) => {
  const x = Math.min(...els.map((e) => e.x));
  const y = Math.min(...els.map((e) => e.y));
  const r = Math.max(...els.map((e) => e.x + e.w));
  const b = Math.max(...els.map((e) => e.y + e.h));
  return { x, y, w: r - x, h: b - y };
};

/** Downscale an uploaded photo for "My Uploads" (kept in browser storage). */
export const toCanvasUpload = (file: File) => readImageFile(file, 1000);
