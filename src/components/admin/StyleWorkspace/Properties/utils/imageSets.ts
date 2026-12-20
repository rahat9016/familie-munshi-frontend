import { IStyleImageSet, IStyleMedia } from "@/src/types/styleProperties";
import { IImageDataSheet } from "@/src/types/styleWorkspace";

export const MAIN_LABEL = "Main Sketch";

/** Drag data type of an image box being re-arranged (vs. files dropped in). */
export const IMAGE_SET_DRAG_TYPE = "application/x-style-image-set";

/** Moves one image box to `index` (0-based); the website shows them in this order. */
export const moveImageSet = (sets: IStyleImageSet[], id: string, index: number): IStyleImageSet[] => {
  const from = sets.findIndex((s) => s.id === id);
  if (from < 0) return sets;
  const next = [...sets];
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(index, next.length)), 0, item);
  return next;
};

/** "No Name" and pictures without a label stay on the Properties page only. */
export const isLabeled = (m: IStyleMedia) => !!m.label && m.label !== "No Name";

/** Shown on the website after the launch. */
export const isWebsiteMedia = (m: IStyleMedia) => /^(website_|promotional )/i.test(m.label);

/** Makes a picture the default = "Main Sketch"; the former one takes over its label. */
export const setDefault = (set: IStyleImageSet, id: string): IStyleImageSet => {
  const label = set.media.find((m) => m.id === id)?.label ?? "";
  return {
    ...set,
    defaultId: id,
    media: set.media.map((m) =>
      m.id === id ? { ...m, label: MAIN_LABEL } : m.label === MAIN_LABEL ? { ...m, label: label === MAIN_LABEL ? "" : label } : m
    ),
  };
};

/** Moves the picked pictures one place to the left (-1) or right (1). */
export const shift = (media: IStyleMedia[], ids: string[], step: 1 | -1): IStyleMedia[] => {
  const next = [...media];
  const indexes = next.flatMap((m, i) => (ids.includes(m.id) ? [i] : []));
  if (step === 1) indexes.reverse();
  for (const i of indexes) {
    const to = i + step;
    if (to < 0 || to >= next.length || ids.includes(next[to].id)) continue;
    [next[i], next[to]] = [next[to], next[i]];
  }
  return next;
};

export const removeMedia = (set: IStyleImageSet, ids: string[]): IStyleImageSet => {
  const media = set.media.filter((m) => !ids.includes(m.id));
  return { ...set, media, defaultId: media.some((m) => m.id === set.defaultId) ? set.defaultId : (media[0]?.id ?? "") };
};

/** Labeled pictures of every image box, as Specification → Image shows them. */
export const labeledImages = (sets: IStyleImageSet[]) => {
  const labeled = sets.flatMap((s) => s.media.filter((m) => m.kind === "image" && isLabeled(m)));
  // A copied image box holds the same pictures again; a sheet shows each once.
  return [...new Map(labeled.map((m) => [m.src, { src: m.src, label: m.label }])).values()];
};

/**
 * Carries a change of the Properties pictures over to the draft image sheets:
 * newly labeled pictures are added, renamed ones renamed, removed ones removed.
 * Pictures taken off a sheet by hand stay off.
 */
export const syncImageSheets = (
  sheets: IImageDataSheet[],
  before: IStyleImageSet[],
  after: IStyleImageSet[]
): IImageDataSheet[] => {
  const old = new Map(labeledImages(before).map((i) => [i.src, i.label]));
  const now = new Map(labeledImages(after).map((i) => [i.src, i.label]));
  const same = old.size === now.size && [...now].every(([src, label]) => old.get(src) === label);
  if (same) return sheets;
  return sheets.map((sheet) => {
    if (sheet.state !== "DRAFT") return sheet;
    const kept = sheet.images.flatMap((image) => {
      if (old.has(image.src) && !now.has(image.src)) return [];
      const label = now.get(image.src);
      return [label && label !== old.get(image.src) ? { ...image, label } : image];
    });
    const added = [...now]
      .filter(([src]) => !old.has(src) && !kept.some((i) => i.src === src))
      .map(([src, label]) => ({ src, label }));
    return { ...sheet, images: [...kept, ...added] };
  });
};
