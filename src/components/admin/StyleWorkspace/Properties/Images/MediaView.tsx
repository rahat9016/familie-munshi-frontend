"use client";

import { cn } from "@/src/lib/utils";
import { IStyleMedia } from "@/src/types/styleProperties";
import { getImage } from "@/src/utils/imageStore";
import { Film } from "lucide-react";
import { useEffect, useState } from "react";

/** Picture or video of a style; thumbnails show videos as a film icon. */
export default function MediaView({ media, thumbnail = false, className }: { media: IStyleMedia; thumbnail?: boolean; className?: string }) {
  const [video, setVideo] = useState<string | null>();
  const isVideo = media.kind === "video";
  const load = isVideo && !thumbnail;

  useEffect(() => {
    if (!load) return;
    let active = true;
    void getImage(media.id).then((url) => active && setVideo(url));
    return () => {
      active = false;
    };
  }, [load, media.id]);

  if (!isVideo)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={media.src} alt={media.label || "Style picture"} draggable={false} className={cn("size-full", className)} />;
  if (thumbnail || !video)
    return (
      <span className="flex size-full flex-col items-center justify-center gap-1 bg-light text-xs text-secondary-gary">
        <Film className="size-6" />
        {!thumbnail && (video === null ? "The video is not stored in this browser." : "Loading video…")}
      </span>
    );
  return <video src={video} controls className={cn("size-full", className)} />;
}
