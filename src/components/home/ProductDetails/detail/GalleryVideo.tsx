"use client";

import { getImage } from "@/src/utils/imageStore";
import { VIDEO_PREFIX } from "@/src/utils/publishedStyles";
import { Play } from "lucide-react";
import { useEffect, useState } from "react";

export const isVideo = (src: string) => src.startsWith(VIDEO_PREFIX);

/** A product video ("video:<id>"); `still` = its picture in the thumbnail rail. */
export default function GalleryVideo({ src, still = false }: { src: string; still?: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void getImage(src.slice(VIDEO_PREFIX.length)).then((data) => active && setUrl(data));
    return () => {
      active = false;
    };
  }, [src]);

  if (!url) return <span className="flex size-full items-center justify-center bg-light"><Play size={24} className="text-gray-400" /></span>;
  if (still)
    return (
      <span className="relative block size-full">
        <video src={url} muted preload="metadata" className="size-full object-cover" />
        <Play size={24} fill="currentColor" className="absolute inset-0 m-auto text-white drop-shadow" />
      </span>
    );
  return <video src={url} controls autoPlay muted loop playsInline className="size-full object-contain" />;
}
