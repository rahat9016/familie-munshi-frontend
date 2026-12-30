"use client";

import { useRef } from "react";
import { ProductDesigner } from "./hooks/useProductDesigner";

const BTN = "h-full rounded-md bg-white/90 px-2.5 text-xs font-bold text-primary shadow-sm ring-1 ring-primary/30 backdrop-blur transition-colors hover:bg-primary hover:text-white sm:text-sm";
/** JPG, PNG, SVG show right away; AI / EPS / PDF arrive as a file tile. */
const ACCEPT = "image/*,.svg,.ai,.eps,.pdf";

/** Tools above the picture, at most 0.8 cm high (client p.7). */
export default function DesignToolbar({ designer }: { designer: ProductDesigner }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div data-design-toolbar className="absolute inset-x-2 top-2 z-20 flex h-[0.8cm] items-stretch gap-1.5">
      <button type="button" className={BTN} onClick={() => input.current?.click()}>
        Upload Image/file
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={ACCEPT}
        className="hidden"
        data-design-upload
        onChange={(e) => {
          void designer.addFiles([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
      <button type="button" className={BTN} onClick={() => designer.setPanel("artwork")}>
        Add Artwork
      </button>
      <button type="button" className={BTN} onClick={designer.addText}>
        Add Text
      </button>
      <button type="button" className={`${BTN} flex flex-col items-center justify-center leading-none`} onClick={() => designer.setPanel("names")}>
        <span className="text-[11px]">Name</span>
        <span className="text-[11px] tracking-widest">00</span>
      </button>
    </div>
  );
}
