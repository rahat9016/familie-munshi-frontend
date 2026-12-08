import { cn } from "@/src/lib/utils";
import { ImageIcon } from "lucide-react";

/** Fixed-size thumbnail with an icon placeholder. */
export default function Thumb({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  return (
    <span
      data-cell-image
      className={cn(
        "inline-flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-light-dark bg-light",
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="size-full object-contain" />
      ) : (
        <ImageIcon className="size-5 text-secondary-gary/60" />
      )}
    </span>
  );
}
