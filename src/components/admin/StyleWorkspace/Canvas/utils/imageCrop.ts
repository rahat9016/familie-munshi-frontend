import { ICanvasCrop, ICanvasElement } from "@/src/types/styleWorkspace";
import { placeBox } from "./geometry";

export const FULL_CROP: ICanvasCrop = { x: 0, y: 0, w: 1, h: 1 };

/** Crop as seen on the page: a flipped image shows its crop mirrored. */
export const visualCrop = (el: ICanvasElement): ICanvasCrop => {
  const c = el.crop ?? FULL_CROP;
  return {
    ...c,
    x: el.flipH ? 1 - c.x - c.w : c.x,
    y: el.flipV ? 1 - c.y - c.h : c.y,
  };
};

/** Box of the whole (uncropped) picture around the visible part. */
export const fullBox = (el: ICanvasElement) => {
  const c = visualCrop(el);
  const w = el.w / c.w;
  const h = el.h / c.h;
  return { x: el.x - c.x * w, y: el.y - c.y * h, w, h };
};

/** Crop (fractions as seen on the page) the way it is stored on the element. */
const storedCrop = (el: ICanvasElement, visual: ICanvasCrop): ICanvasCrop | undefined =>
  visual.w > 0.999 && visual.h > 0.999
    ? undefined
    : {
        ...visual,
        x: el.flipH ? 1 - visual.x - visual.w : visual.x,
        y: el.flipV ? 1 - visual.y - visual.h : visual.y,
      };

/** Element patch that shows only `visual` (fractions of the full box). */
export const cropPatch = (el: ICanvasElement, visual: ICanvasCrop): Partial<ICanvasElement> => {
  const full = fullBox(el);
  return {
    ...placeBox(el, {
      x: full.x + visual.x * full.w,
      y: full.y + visual.y * full.h,
      w: full.w * visual.w,
      h: full.h * visual.h,
    }),
    crop: storedCrop(el, visual),
  };
};

/** Pictures that keep their own proportions ("Fit inside"). */
export const keepsRatio = (el: ICanvasElement) => el.kind === "image" && (el.fit ?? "contain") === "contain";

/**
 * Shrinks a box that is wider or taller than its picture (`ratio` = w / h) so
 * no empty space is left beside it. null = it already fits.
 */
export const hugPatch = (el: ICanvasElement, ratio: number): Partial<ICanvasElement> | null => {
  const full = fullBox(el);
  if (Math.abs(full.w / full.h / ratio - 1) < 0.01) return null;
  const w = Math.min(full.w, full.h * ratio);
  const h = w / ratio;
  const drawn = { x: full.x + (full.w - w) / 2, y: full.y + (full.h - h) / 2, w, h };
  const x = Math.max(el.x, drawn.x);
  const y = Math.max(el.y, drawn.y);
  const seen = {
    x,
    y,
    w: Math.min(el.x + el.w, drawn.x + w) - x,
    h: Math.min(el.y + el.h, drawn.y + h) - y,
  };
  if (seen.w <= 0 || seen.h <= 0) return null;
  return {
    ...placeBox(el, seen),
    crop: storedCrop(el, { x: (x - drawn.x) / w, y: (y - drawn.y) / h, w: seen.w / w, h: seen.h / h }),
  };
};

/** Width / height of the picture file. */
export const imageRatio = (src: string) =>
  new Promise<number>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth / Math.max(img.naturalHeight, 1));
    img.onerror = () => reject(new Error("Could not load that image"));
    img.src = src;
  });

/** Largest centred crop (visual fractions) of the full box with `ratio` = w / h. */
export const ratioCrop = (el: ICanvasElement, ratio: number): ICanvasCrop => {
  const { w, h } = fullBox(el);
  const cw = Math.min(1, (h * ratio) / w);
  const ch = Math.min(1, w / ratio / h);
  return { x: (1 - cw) / 2, y: (1 - ch) / 2, w: cw, h: ch };
};
