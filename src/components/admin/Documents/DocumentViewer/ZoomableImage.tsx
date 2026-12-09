"use client";

import { cn } from "@/src/lib/utils";
import { MouseEvent, useLayoutEffect, useRef, useState } from "react";

/** Zoomed picture width, relative to the window. */
const ZOOM = 2.5;

/**
 * Full-tab image. Click a spot to zoom in there, scroll to read the rest,
 * click again to fit the window.
 */
export default function ZoomableImage({ src, alt }: { src: string; alt: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  /** Clicked spot as a fraction of the picture; null → fitted. */
  const [focus, setFocus] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const el = scroller.current;
    const img = el?.querySelector("img");
    if (!el || !img || !focus) return;
    el.scrollLeft = img.offsetLeft + img.offsetWidth * focus.x - el.clientWidth / 2;
    el.scrollTop = img.offsetTop + img.offsetHeight * focus.y - el.clientHeight / 2;
  }, [focus]);

  const toggle = (e: MouseEvent<HTMLImageElement>) => {
    if (focus) return setFocus(null);
    const rect = e.currentTarget.getBoundingClientRect();
    setFocus({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  };

  return (
    <div
      ref={scroller}
      className={cn("relative size-full overflow-auto", !focus && "flex items-center justify-center p-4 sm:p-8")}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        title={focus ? "Click to zoom out" : "Click to zoom in"}
        onClick={toggle}
        style={focus ? { width: `${ZOOM * 100}%` } : undefined}
        className={focus ? "max-w-none cursor-zoom-out" : "max-h-full max-w-full cursor-zoom-in object-contain shadow-2xl"}
      />
    </div>
  );
}
