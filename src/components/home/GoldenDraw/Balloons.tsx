"use client";

import { useMemo } from "react";
import { BalloonsProps } from "./types";

const COLORS = ["#f9c6d3", "#fdd9b5", "#bfe3f7"];

/** Small WINNER balloons rising from the bottom: one per won percent. */
export default function Balloons({ count, runId }: BalloonsProps) {
  const balloons = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        // Seeded by runId so a re-render keeps the same flight.
        const r = (k: number) => {
          const x = Math.sin((i + 1) * 9301 + k * 49297 + runId.length * 233) * 10000;
          return x - Math.floor(x);
        };
        return {
          left: r(1) * 96,
          delay: r(2) * 2.5,
          duration: 4.5 + r(3) * 3,
          size: 38 + r(4) * 22,
          color: COLORS[i % COLORS.length],
          sway: (r(5) - 0.5) * 60,
        };
      }),
    [count, runId]
  );
  if (!count) return null;

  return (
    <div key={runId} data-testid="balloons" aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      <style>{`
        @keyframes gd-rise { from { transform: translate(0, 0); opacity: 1; } 90% { opacity: 1; } to { transform: translate(var(--sway), -115vh); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .gd-balloon { animation-duration: 0.01s !important; } }
      `}</style>
      {balloons.map((b, i) => (
        <div
          key={i}
          className="gd-balloon absolute bottom-[-90px] flex flex-col items-center"
          style={{
            left: `${b.left}%`,
            animation: `gd-rise ${b.duration}s ease-in ${b.delay}s forwards`,
            ["--sway" as string]: `${b.sway}px`,
          }}
        >
          <div
            className="flex items-center justify-center rounded-[50%] text-[9px] font-bold tracking-wide text-secondary/80 shadow-sm"
            style={{ width: b.size, height: b.size * 1.2, background: b.color }}
          >
            WINNER
          </div>
          <div className="h-8 w-px bg-secondary/30" />
        </div>
      ))}
    </div>
  );
}
