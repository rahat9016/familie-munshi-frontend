import { ICanvasElement } from "@/src/types/styleWorkspace";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A spot on an element's frame: -1 / 0 / 1 = left / middle / right, top / middle / bottom. */
export interface FramePoint {
  hx: -1 | 0 | 1;
  hy: -1 | 0 | 1;
}

/** Smallest side of a resized element, in page units. */
export const MIN_SIZE = 6;

export const isLine = (el: ICanvasElement) => el.kind === "line" || el.kind === "arrow";

const turn = (x: number, y: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) };
};

export const centerOf = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

/** Where a frame point sits on the page; `gap` moves it outwards. */
export const framePosition = (el: ICanvasElement, { hx, hy }: FramePoint, gap = 0) => {
  const c = centerOf(el);
  const d = turn(hx * (el.w / 2 + gap), hy * (el.h / 2 + gap), el.rotation);
  return { x: c.x + d.x, y: c.y + d.y };
};

/**
 * New box for `el`, given in the element's own unrotated frame. Elements turn
 * around their centre, so the centre has to move along with the rotation.
 */
export const placeBox = (el: ICanvasElement, box: Box): Box => {
  const from = centerOf(el);
  const to = centerOf(box);
  const d = turn(to.x - from.x, to.y - from.y, el.rotation);
  return { x: from.x + d.x - box.w / 2, y: from.y + d.y - box.h / 2, w: box.w, h: box.h };
};

/** Upright box around the element as it is seen on the page. */
export const visualBox = (el: ICanvasElement): Box => {
  const a = (el.rotation * Math.PI) / 180;
  const cos = Math.abs(Math.cos(a));
  const sin = Math.abs(Math.sin(a));
  const w = el.w * cos + el.h * sin;
  const h = el.w * sin + el.h * cos;
  const c = centerOf(el);
  return { x: c.x - w / 2, y: c.y - h / 2, w, h };
};

/** Drag the handle of `el` (as it was when the drag started) to page point `p`. */
export const resizeElement = (
  el: ICanvasElement,
  handle: FramePoint,
  p: { x: number; y: number },
  keepRatio: boolean
): Partial<ICanvasElement> => {
  const { hx, hy } = handle;
  // The opposite side stays where it is.
  const anchor = framePosition(el, { hx: -hx, hy: -hy } as FramePoint);
  const d = turn(p.x - anchor.x, p.y - anchor.y, -el.rotation);
  let { w, h } = el;
  let sx: number = hx;
  let sy: number = hy;

  if (keepRatio && w > 0 && h > 0) {
    const scale = Math.max(
      hx ? (hx * d.x) / w : 0,
      hy ? (hy * d.y) / h : 0,
      Math.min(1, MIN_SIZE / Math.min(w, h))
    );
    w *= scale;
    h *= scale;
  } else {
    const min = isLine(el) ? 0 : MIN_SIZE;
    if (hx) {
      w = Math.max(min, Math.abs(d.x));
      sx = Math.sign(d.x) || hx;
    }
    if (hy) {
      h = Math.max(min, Math.abs(d.y));
      sy = Math.sign(d.y) || hy;
    }
  }

  const out = turn((sx * w) / 2, (sy * h) / 2, el.rotation);
  const box = { x: anchor.x + out.x - w / 2, y: anchor.y + out.y - h / 2, w, h };
  if (!isLine(el)) return box;
  // A line pulled past its other end points the other way.
  const crossedX = sx !== hx;
  const crossedY = sy !== hy;
  return {
    ...box,
    flipY: crossedX !== crossedY ? !el.flipY : el.flipY,
    rotation: (el.rotation + (crossedX ? 180 : 0)) % 360,
  };
};

/** Degrees from `center` to `p`. */
export const angleTo = (center: { x: number; y: number }, p: { x: number; y: number }) =>
  (Math.atan2(p.y - center.y, p.x - center.x) * 180) / Math.PI;

/** 0–360°; Shift = steps of 15°, otherwise it only catches on straight angles. */
export const snapAngle = (degrees: number, steps: boolean) => {
  const a = ((degrees % 360) + 360) % 360;
  if (steps) return (Math.round(a / 15) * 15) % 360;
  const straight = Math.round(a / 90) * 90;
  return Math.abs(a - straight) < 3 ? straight % 360 : Math.round(a * 10) / 10;
};
