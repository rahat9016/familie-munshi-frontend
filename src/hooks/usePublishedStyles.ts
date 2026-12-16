"use client";

import { IPublishedStyle } from "@/src/types/styleProperties";
import { readPublishedStyles } from "@/src/utils/publishedStyles";
import { useEffect, useState } from "react";

const NONE: IPublishedStyle[] = [];

/** "Product Launched" styles, newest first. Read again when the visitor returns to the tab. */
export function usePublishedStyles() {
  const [styles, setStyles] = useState<IPublishedStyle[]>();

  useEffect(() => {
    let active = true;
    const load = () =>
      void readPublishedStyles().then((list) => {
        if (active) setStyles(list.length ? [...list].reverse() : NONE);
      });
    load();
    window.addEventListener("focus", load);
    return () => {
      active = false;
      window.removeEventListener("focus", load);
    };
  }, []);

  return { styles: styles ?? NONE, isLoading: styles === undefined };
}
