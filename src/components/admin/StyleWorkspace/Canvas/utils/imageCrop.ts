import { ICanvasCrop, ICanvasElement } from "@/src/types/styleWorkspace";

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

/** Element patch that shows only `visual` (fractions of the full box). */
export const cropPatch = (el: ICanvasElement, visual: ICanvasCrop): Partial<ICanvasElement> => {
  const full = fullBox(el);
  const w = full.w * visual.w;
  const h = full.h * visual.h;
  const dx = full.x + visual.x * full.w + w / 2 - (el.x + el.w / 2);
  const dy = full.y + visual.y * full.h + h / 2 - (el.y + el.h / 2);
  // A rotated image turns around its centre, so move the new centre with it.
  const a = (el.rotation * Math.PI) / 180;
  const cx = el.x + el.w / 2 + dx * Math.cos(a) - dy * Math.sin(a);
  const cy = el.y + el.h / 2 + dx * Math.sin(a) + dy * Math.cos(a);
  const isFull = visual.w > 0.999 && visual.h > 0.999;
  return {
    x: cx - w / 2,
    y: cy - h / 2,
    w,
    h,
    crop: isFull
      ? undefined
      : {
          ...visual,
          x: el.flipH ? 1 - visual.x - visual.w : visual.x,
          y: el.flipV ? 1 - visual.y - visual.h : visual.y,
        },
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
