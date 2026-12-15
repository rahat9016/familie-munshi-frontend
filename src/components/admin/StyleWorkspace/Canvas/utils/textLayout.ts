import { CanvasDash, CanvasParagraph, ICanvasElement } from "@/src/types/styleWorkspace";
import { CSSProperties } from "react";
import { placeBox } from "./geometry";

/** Text layout shared by the page, the exports and the auto-size measuring. */

export const INDENT_STEP = 18;

export const PARAGRAPHS: Record<CanvasParagraph, { label: string; fontSize: number; fontWeight: number }> = {
  normal: { label: "Normal text", fontSize: 14, fontWeight: 400 },
  h1: { label: "Heading 1", fontSize: 28, fontWeight: 700 },
  h2: { label: "Heading 2", fontSize: 22, fontWeight: 700 },
  h3: { label: "Heading 3", fontSize: 18, fontWeight: 700 },
};

export const FONT_WEIGHTS = [
  { value: 300, label: "Light" },
  { value: 400, label: "Normal" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semi bold" },
  { value: 700, label: "Bold" },
  { value: 900, label: "Black" },
];

export const weightOf = (el: ICanvasElement) => el.fontWeight ?? (el.bold ? 700 : 400);

const PAD = { text: "2px", callout: "6px 8px" };

export const textStyle = (el: ICanvasElement): CSSProperties => ({
  width: "100%",
  padding: el.kind === "callout" ? PAD.callout : PAD.text,
  fontFamily: el.fontFamily ?? "Arial",
  fontSize: `${el.fontSize ?? 14}px`,
  fontWeight: String(weightOf(el)),
  fontStyle: el.italic ? "italic" : "normal",
  textDecoration: [(el.underline || el.link) && "underline", el.strike && "line-through"].filter(Boolean).join(" ") || "none",
  textAlign: el.textAlign,
  color: el.color,
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
  lineHeight: "1.3",
  boxSizing: "border-box",
});

/** Text split into lines with their list marker. */
export const textLines = (el: ICanvasElement) =>
  (el.text ?? "").split("\n").map((line, i) => ({
    text: line,
    marker: el.listType === "bullet" ? "•" : el.listType === "ordered" ? `${i + 1}.` : "",
  }));

export const lineStyle = (el: ICanvasElement): CSSProperties => ({
  paddingLeft: `${(el.indent ?? 0) * INDENT_STEP}px`,
  minHeight: "1.3em",
  ...(el.listType && el.listType !== "none" ? { display: "flex", gap: "6px" } : {}),
});

/** Height the text needs at the element's width (page units). */
export const measureTextHeight = (el: ICanvasElement) => {
  const box = document.createElement("div");
  Object.assign(box.style, textStyle(el), {
    position: "absolute",
    visibility: "hidden",
    width: `${Math.max(el.w, 1)}px`,
  });
  textLines(el).forEach(({ text, marker }) => {
    const row = document.createElement("div");
    Object.assign(row.style, lineStyle(el));
    if (marker) row.append(Object.assign(document.createElement("span"), { textContent: marker }));
    row.append(Object.assign(document.createElement("span"), { textContent: text }));
    box.append(row);
  });
  document.body.append(box);
  const height = box.offsetHeight;
  box.remove();
  return Math.max(height, 16);
};

/** Auto-size text boxes: grow / shrink to the text after any change. */
export const fitAutoSize = (before: ICanvasElement[], after: ICanvasElement[]) =>
  after.map((el) => {
    if (el.kind !== "text" || !el.autoSize || before.includes(el)) return el;
    return { ...el, ...placeBox(el, { x: el.x, y: el.y, w: el.w, h: measureTextHeight(el) }) };
  });

export const dashArray = (dash: CanvasDash | undefined, width: number) => {
  const w = Math.max(width, 1);
  switch (dash) {
    case "dashed": return `${w * 4} ${w * 3}`;
    // Round caps turn a near-zero dash into a dot.
    case "dotted": return `0.1 ${w * 2.2}`;
    case "dashdot": return `${w * 4} ${w * 2.5} 0.1 ${w * 2.5}`;
    default: return undefined;
  }
};

/** Only web / mail links; a bare domain gets https://. "" when unusable. */
export const safeLink = (raw: string) => {
  const value = raw.trim();
  if (!value) return "";
  if (/^(https?:\/\/|mailto:)/i.test(value)) return value;
  return /^[\w-]+(\.[\w-]+)+/.test(value) ? `https://${value}` : "";
};
