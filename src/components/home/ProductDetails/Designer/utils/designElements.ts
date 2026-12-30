import { DesignElement, DesignImage, DesignText, NamesNumbersSetup } from "../types";

/** The picture's width stands for this many inches of garment (sizes shown in inches). */
export const STAGE_INCHES = 28;
export const toInches = (fraction: number) => Math.round(fraction * STAGE_INCHES * 100) / 100;
export const fromInches = (inches: number) => inches / STAGE_INCHES;

export const FONTS = ["Arial Black", "Impact", "Arial", "Verdana", "Trebuchet MS", "Georgia", "Times New Roman", "Courier New"];
export const COLORS = ["#111111", "#FFFFFF", "#E11D48", "#F97316", "#FACC15", "#16A34A", "#2563EB", "#7C3AED", "#6B7280"];

export const newId = () => `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

/** A picture centred on the view, 40 % of the width wide at most. */
export const newImage = (src: string, name: string, ratio: number, view: number): DesignImage => {
  const w = ratio >= 1 ? 0.4 : 0.4 * ratio;
  return {
    id: newId(),
    kind: "image",
    view,
    x: 0.5,
    y: 0.45,
    w,
    h: w / ratio,
    rotation: 0,
    flipX: false,
    flipY: false,
    src,
    original: src,
    name,
    oneColor: "",
    removeBg: false,
    crop: [0, 0, 0, 0],
  };
};

export const TEXT_DEFAULTS = {
  font: "Arial Black",
  color: "#111111",
  outline: "",
  outlineWidth: 0,
  shape: "straight",
  align: "center",
  rotation: 0,
  flipX: false,
  flipY: false,
} as const;

export const newText = (text: string, view: number, patch: Partial<DesignText> = {}): DesignText => ({
  id: newId(),
  kind: "text",
  view,
  x: 0.5,
  y: 0.4,
  text,
  size: 0.08,
  ...TEXT_DEFAULTS,
  ...patch,
});

let measureCtx: CanvasRenderingContext2D | null = null;

/** Box of a text element, in fractions of the picture width. */
export const textBox = (t: DesignText) => {
  measureCtx ??= document.createElement("canvas").getContext("2d");
  const lines = (t.text || " ").split("\n");
  let widest = 0;
  if (measureCtx) {
    measureCtx.font = `1000px "${t.font}"`;
    widest = Math.max(...lines.map((l) => measureCtx!.measureText(l).width)) / 1000;
  } else widest = Math.max(...lines.map((l) => l.length)) * 0.6;
  const curved = t.shape !== "straight";
  return { w: widest * t.size * (curved ? 1.1 : 1) + t.outlineWidth * 2, h: t.size * (1.2 * lines.length + (curved ? 0.7 : 0)) };
};

export const sizeOf = (el: DesignElement) => (el.kind === "image" ? { w: el.w, h: el.h } : textBox(el));

/** Copy a little down and to the right. */
export const duplicateOf = (el: DesignElement): DesignElement => ({ ...el, id: newId(), x: el.x + 0.03, y: el.y + 0.03, role: undefined } as DesignElement);

/** Names & Numbers lines on the picked side (front = first picture, back = second). */
export const namesNumbersView = (setup: NamesNumbersSetup, views: number) => (setup.side === "Back" && views > 1 ? 1 : 0);

export const DEFAULT_NAMES: NamesNumbersSetup = { names: true, numbers: true, side: "Back", nameHeight: 2, numberHeight: 8, color: "#111111" };
