"use client";

import { useCallback, useState } from "react";

/** Space around the page inside the canvas area, in pixels per side. */
const PAD = 8;

/** Zoom (%) that makes a page fill the width of its scroll area. */
export function useFitZoom(paperWidth: number) {
  const [width, setWidth] = useState(0);
  const areaRef = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    const observer = new ResizeObserver(() => setWidth(node.clientWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const fitZoom = width ? Math.max(10, Math.floor(((width - 2 * PAD) / paperWidth) * 1000) / 10) : 100;
  return { areaRef, fitZoom };
}
