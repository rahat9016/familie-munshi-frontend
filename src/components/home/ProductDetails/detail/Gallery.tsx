"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { ReactNode, useEffect, useRef, useState } from "react";
import GalleryVideo, { isVideo } from "./GalleryVideo";

interface GalleryProps {
  images: string[];
  alt: string;
  /** shown in the bottom left corner of the main image */
  badge?: ReactNode;
  /** "Start Designing": layer drawn over the main picture (gets the shown picture's index). */
  overlay?: (active: number) => ReactNode;
  /** Tools along the top of the main picture. */
  top?: ReactNode;
  /** Under the main picture (e.g. the saved design's actions). */
  below?: ReactNode;
  /** Covers the thumbnail rail (Names and Numbers panel). */
  rail?: ReactNode;
  /** No hover zoom / full screen (while a design is on the picture). */
  still?: boolean;
  /** Picture to show when the parent moves it (e.g. Names & Numbers on the back). */
  view?: number;
  onActiveChange?: (active: number) => void;
}

/** Vertical thumbnail rail + large main image. */
export default function Gallery({ images, alt, badge, overlay, top, below, rail, still = false, view, onActiveChange }: GalleryProps) {
  const [active, setShown] = useState(0);
  // Follow `view` when the parent changes it (render-time sync, no effect pass).
  const [followed, setFollowed] = useState(view);
  if (view !== followed) {
    setFollowed(view);
    if (view !== undefined && view < images.length) setShown(view);
  }
  const setActive = (i: number) => {
    setShown(i);
    onActiveChange?.(i);
  };
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const [isFullScreen, setIsFullScreen] = useState(false);
  const list = images.length ? images : [""];

  // Display order of the thumbnail rail (indexes into `list`). Turning the
  // mouse wheel over the rail rotates it: 1,2,3 → 2,3,1 → 3,1,2 (and back).
  const [order, setOrder] = useState<number[]>(() => list.map((_, i) => i));
  const railRef = useRef<HTMLDivElement>(null);
  // A different number of pictures (other colour) starts again from 1,2,3…
  const shown = order.length === list.length ? order : list.map((_, i) => i);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let last = 0;
    const onWheel = (e: WheelEvent) => {
      // Only the vertical rail (md+) rotates; the mobile row keeps its normal scroll.
      if (list.length < 2 || !window.matchMedia("(min-width: 768px)").matches || e.deltaY === 0) return;
      e.preventDefault();
      const now = Date.now();
      if (now - last < 180) return; // one step per wheel notch (trackpads send many events)
      last = now;
      setOrder((prev) => {
        const o = prev.length === list.length ? prev : list.map((_, i) => i);
        return e.deltaY > 0 ? [...o.slice(1), o[0]] : [o[o.length - 1], ...o.slice(0, -1)];
      });
    };
    rail.addEventListener("wheel", onWheel, { passive: false });
    return () => rail.removeEventListener("wheel", onWheel);
  }, [list.length]);

  const showsVideo = isVideo(list[active]);

  const trackCursor = (e: React.MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 100;
    const y = ((e.clientY - box.top) / box.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  useEffect(() => {
    if (isFullScreen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isFullScreen]);

  return (
    <div className="flex flex-col-reverse md:flex-row gap-2 pt-0 md:pt-0">
      {/* Thumbnails */}
      {/* md+: the rail is as tall as the main image and shows three whole
          thumbnails (no half-cut third one); more scroll into view.
          1.3cm wider than before, taken from the main image (review 27.12.2026). */}
      <div className="relative w-full shrink-0 md:w-[calc(8rem+1.3cm)] lg:w-[calc(10rem+1.3cm)] xl:w-[calc(11rem+1.3cm)]">
      {rail}
      <div
        ref={railRef}
        className="flex w-full flex-row gap-1 overflow-x-auto py-1 md:absolute md:inset-0 md:py-0 md:flex-col md:overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
          {shown.map((i) => {
            const src = list[i];
            return (
            <button
              key={i}
              type="button"
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
              className={`flex w-24 aspect-3/4 shrink-0 rounded-lg transition-all md:aspect-auto md:h-[calc((100%-0.5rem)/3)] md:w-full ${
                active === i ? "border-[1.5px] border-secondary" : "border-[1.5px] border-transparent hover:border-gray-300"
              }`}
            >
              <div className="relative h-full w-full overflow-hidden rounded-md bg-light">
                {isVideo(src) ? <GalleryVideo src={src} still /> : <Image src={src} alt={`${alt} ${i + 1}`} fill sizes="(max-width: 768px) 80px, 230px" className="object-cover" />}
              </div>
            </button>
            );
          })}
      </div>
      </div>

      {/* Main image — starts at the very top and the box takes the picture's own
          height (no empty band above or below); zooms toward the cursor on hover */}
      <div className="flex-1 self-start">
      <div
        className={`relative overflow-hidden rounded-xl bg-light ${
          showsVideo || !list[active] ? "aspect-4/5 md:aspect-3/4" : still ? "" : "cursor-zoom-in"
        }`}
        onMouseEnter={() => !still && setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={trackCursor}
        onClick={() => !showsVideo && !still && setIsFullScreen(true)}
      >
        {showsVideo ? <GalleryVideo src={list[active]} /> : list[active] ? <Image
          src={list[active]}
          alt={alt}
          width={0}
          height={0}
          sizes="(max-width:1024px) 90vw, 60vw"
          style={{ transformOrigin: origin }}
          className={`block h-auto w-full transition-transform duration-200 ease-out ${
            zoomed && !still ? "scale-200" : "scale-100"
          }`}
          priority
        /> : null}
        {!showsVideo && overlay?.(active)}
        {top}
        {badge && <div className="pointer-events-none absolute bottom-3 left-3">{badge}</div>}
      </div>
      {below}
      </div>

      {/* Full-screen Modal */}
      {isFullScreen && (
        <div className="fixed inset-0 z-100 overflow-y-auto bg-white">
          <button
            type="button"
            onClick={() => setIsFullScreen(false)}
            className="fixed right-6 top-6 z-110 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors shadow-md"
          >
            <X size={24} />
          </button>
          
          <div className="flex min-h-full w-full flex-col-reverse md:flex-row items-start gap-1">
            <div className="flex w-full shrink-0 overflow-x-auto gap-1 p-1 md:w-32 lg:w-40 xl:w-44 md:flex-col [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:sticky md:top-0">
              {list.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`flex aspect-3/4 h-20 md:h-auto md:w-full shrink-0 rounded-lg p-[3px] transition-all ${
                    active === i ? "border-[1.5px] border-secondary" : "border-[1.5px] border-transparent hover:border-gray-300"
                  }`}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-md bg-light">
                    {isVideo(src) ? <GalleryVideo src={src} still /> : <Image src={src} alt={`${alt} ${i + 1}`} fill sizes="128px" className="object-cover" />}
                  </div>
                </button>
              ))}
            </div>

            {/* Main Image (Modal) */}
            <div className="relative flex-1 w-full bg-transparent flex justify-center">
              {showsVideo ? <GalleryVideo src={list[active]} /> : <img
                src={list[active]}
                alt={alt}
                className="w-full h-auto object-top"
              />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
