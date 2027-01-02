"use client";

import { cn } from "@/src/lib/utils";
import PortfolioCard from "../PortfolioCard";
import { StoreChartProps } from "../types";
import { twoDigits } from "../utils/portfolioData";

/** STORE: per line, how many orders still have pieces in its Boxes. Click the number for the orders. */
export default function StoreChart({ lines, chart, onOpen }: StoreChartProps) {
  return (
    <PortfolioCard title="STORE" testId="store-chart">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))]">
        {lines.map((line) => {
          const count = chart[line.id]?.length ?? 0;
          return (
            <div key={line.id} className="border border-amber-400 text-center">
              <div className="bg-light py-1 text-2xl font-bold text-secondary-dark">{line.name}</div>
              <button
                type="button"
                data-testid={`store-count-${line.name}`}
                onClick={() => onOpen(line)}
                disabled={!count}
                className={cn(
                  "w-full py-1 text-xl font-bold",
                  count ? "cursor-pointer text-red-600 hover:bg-red-50" : "cursor-default text-emerald-600"
                )}
              >
                {twoDigits(count)}
              </button>
            </div>
          );
        })}
      </div>
    </PortfolioCard>
  );
}
