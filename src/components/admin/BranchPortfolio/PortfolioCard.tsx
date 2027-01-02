"use client";

import { cn } from "@/src/lib/utils";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { PortfolioCardProps } from "./types";

/**
 * A portfolio tab: header with its count, rows below. Double-click the header
 * to see it full screen; the cross (or Esc) brings it back.
 */
export default function PortfolioCard({ title, count, countTone = "green", rounded, className, children, testId }: PortfolioCardProps) {
  const [big, setBig] = useState(false);

  useEffect(() => {
    if (!big) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setBig(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [big]);

  return (
    <section
      data-testid={testId}
      data-expanded={big || undefined}
      className={cn(
        "flex flex-col overflow-hidden border-2 border-amber-400 bg-white",
        rounded ? "rounded-3xl" : "rounded-md",
        big ? "fixed inset-3 z-50 shadow-2xl" : className
      )}
    >
      <header
        onDoubleClick={() => setBig((b) => !b)}
        title="Double-click to see it full screen"
        className="flex shrink-0 cursor-zoom-in select-none items-stretch border-b-2 border-amber-400 bg-[#FBE3D6]"
      >
        <h3 className="flex-1 px-3 py-1.5 text-center text-base font-bold tracking-wide text-secondary-dark">{title}</h3>
        {count !== undefined && (
          <span
            data-testid={testId && `${testId}-count`}
            className={cn(
              "flex min-w-14 items-center justify-center border-l-2 border-amber-400 bg-white px-2 text-lg font-bold",
              countTone === "red" ? "text-red-600" : "text-emerald-600"
            )}
          >
            {count}
          </span>
        )}
        {big && (
          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={() => setBig(false)}
            className="flex w-10 cursor-pointer items-center justify-center border-l-2 border-amber-400 bg-white hover:bg-red-50"
          >
            <X className="size-5" />
          </button>
        )}
      </header>
      <div className={cn("min-h-0 flex-1 overflow-y-auto", big ? "p-3" : "max-h-64")}>{children}</div>
    </section>
  );
}
