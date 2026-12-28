"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { ReactNode, useEffect, useState } from "react";
import GalleryVideo, { isVideo } from "./GalleryVideo";

interface GalleryProps {
  images: string[];
  alt: string;
  /** shown in the bottom left corner of the main image */
  badge?: ReactNode;
}

/** Vertical thumbnail rail + large main image. */
export default function Gallery({ images, alt, badge }: GalleryProps) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const [isFullScreen, setIsFullScreen] = useState(false);
  const list = images.length ? images : [""];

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
      <div className="flex w-full flex-row gap-1 overflow-x-auto py-1 md:absolute md:inset-0 md:py-0 md:flex-col md:overflow-x-hidden md:overflow-y-auto md:snap-y md:snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {list.map((src, i) => (
            <button
              key={i}
              type="button"
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
              className={`flex w-24 aspect-3/4 shrink-0 rounded-lg transition-all md:aspect-auto md:h-[calc((100%-0.5rem)/3)] md:w-full md:snap-start ${
                active === i ? "border-[1.5px] border-secondary" : "border-[1.5px] border-transparent hover:border-gray-300"
              }`}
            >
              <div className="relative h-full w-full overflow-hidden rounded-md bg-light">
                {isVideo(src) ? <GalleryVideo src={src} still /> : <Image src={src} alt={`${alt} ${i + 1}`} fill sizes="(max-width: 768px) 80px, 230px" className="object-cover" />}
              </div>
            </button>
          ))}
      </div>
      </div>

      {/* Main image — the whole picture fits (no crop); zooms toward the cursor on hover */}
      <div
        className={`relative aspect-4/5 md:aspect-3/4 flex-1 overflow-hidden rounded-xl bg-light ${showsVideo ? "" : "cursor-zoom-in"}`}
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={trackCursor}
        onClick={() => !showsVideo && setIsFullScreen(true)}
      >
        {showsVideo ? <GalleryVideo src={list[active]} /> : <Image
          src={list[active]}
          alt={alt}
          fill
          sizes="(max-width:1024px) 90vw, 60vw"
          style={{ transformOrigin: origin }}
          className={`object-contain transition-transform duration-200 ease-out ${
            zoomed ? "scale-200" : "scale-100"
          }`}
          priority
        />}
        {badge && <div className="pointer-events-none absolute bottom-3 left-3">{badge}</div>}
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
