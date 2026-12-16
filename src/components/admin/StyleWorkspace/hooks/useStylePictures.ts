"use client";

import { useStyleProperties } from "./useStyleProperties";

/** Pictures of a style from its Properties page; `main` = the default one ("" = none yet). */
export function useStylePictures(articleId: string) {
  const { p } = useStyleProperties(articleId);
  const media = p.imageSets.flatMap((s) => s.media).filter((m) => m.kind === "image");
  const main = media.find((m) => m.id === p.imageSets[0]?.defaultId) ?? media[0];
  return { pictures: [...new Map(media.map((m) => [m.src, { src: m.src, label: m.label || "No Name" }])).values()], main: main?.src ?? "" };
}
