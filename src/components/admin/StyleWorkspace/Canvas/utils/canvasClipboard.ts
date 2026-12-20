import { ICanvasElement } from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";

/** Clipboard type for copied canvas elements; other apps ignore it. */
const CLIP_TYPE = "application/x-familie-canvas";
/** How far each repeated paste steps down-right. */
const STEP = 16;

export interface CanvasClip {
  elements: ICanvasElement[];
}

// Kept in memory too, so pasting still works on another page, another
// canvas, or from the right-click menu (which can't read the clipboard).
let memory: CanvasClip | null = null;

/** Copy elements; with `data` (a copy/cut event) they also go on the system clipboard. */
export const copyToClip = (elements: ICanvasElement[], data?: DataTransfer | null) => {
  memory = { elements };
  data?.setData(CLIP_TYPE, JSON.stringify(memory));
};

/**
 * What to paste. On Ctrl+V the system clipboard decides, so something copied
 * elsewhere afterwards (a picture, text) is not shadowed by an old canvas copy.
 */
export const readClip = (data?: DataTransfer | null): CanvasClip | null => {
  const raw = data?.getData(CLIP_TYPE);
  if (raw) {
    try {
      const clip = JSON.parse(raw) as CanvasClip;
      return Array.isArray(clip?.elements) && clip.elements.length ? clip : null;
    } catch {
      return null;
    }
  }
  // Right-click Paste, or a browser that dropped the custom type on copy.
  return !data || data.types.length === 0 ? memory : null;
};

/**
 * Fresh copies of the clip for a page. They keep their spot (pasting onto
 * another page, or after a cut) and step down-right while they would land
 * exactly on what is already there (pasting again on the same page).
 */
export const placeClip = (clip: CanvasClip, onPage: ICanvasElement[]): ICanvasElement[] => {
  const taken = new Set(onPage.map((e) => `${e.kind}:${e.x}:${e.y}`));
  let step = 0;
  while (step < STEP * 50 && clip.elements.some((e) => taken.has(`${e.kind}:${e.x + step}:${e.y + step}`))) {
    step += STEP;
  }
  return clip.elements.map((e) => ({ ...e, id: newLocalId("el"), x: e.x + step, y: e.y + step }));
};
