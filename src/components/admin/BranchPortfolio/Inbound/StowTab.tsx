"use client";

import { cn } from "@/src/lib/utils";
import CellMenu from "../CellMenu";
import PortfolioCard from "../PortfolioCard";
import { StowTabProps } from "../types";

/**
 * Stow: received POs and returned orders to put away, first come on top.
 * ⋮ Working marks a row light red; Done takes it off (a returned order goes on to Pay Back).
 */
export default function StowTab({ rows, onWorking, onDone, onOpen }: StowTabProps) {
  const total = rows.reduce((s, r) => s + r.qty, 0);
  return (
    <PortfolioCard title="Stow" rounded testId="stow">
      <p data-testid="stow-total" className="border-b-2 border-amber-400 py-1 text-center text-xl font-bold text-emerald-600">
        {total}
      </p>
      {rows.length === 0 ? (
        <p className="px-3 py-4 text-center text-xs text-secondary-gary">Nothing to stow</p>
      ) : (
        <ol className="divide-y divide-amber-300">
          {rows.map((r, i) => (
            <li
              key={r.key}
              data-testid="stow-row"
              data-working={r.working || undefined}
              className={cn("flex items-stretch text-sm", r.working && "bg-red-100")}
            >
              {r.kind === "RETURN" ? (
                <button
                  type="button"
                  onClick={() => onOpen(r)}
                  title="Show the reasons"
                  className="flex-1 cursor-pointer px-3 py-1.5 text-left font-semibold text-secondary-dark hover:underline"
                >
                  {i + 1}. {r.label}
                </button>
              ) : (
                <span className="flex-1 px-3 py-1.5 font-semibold text-secondary-dark">
                  {i + 1}. {r.label}
                </span>
              )}
              <span className="w-14 px-2 py-1.5 text-right text-xs text-secondary-gary">{r.qty} pcs</span>
              <CellMenu
                label={`${r.label} actions`}
                items={[
                  { label: r.working ? "Not working" : "Working", onSelect: () => onWorking(r, !r.working) },
                  { label: "Done", onSelect: () => onDone(r) },
                ]}
              />
            </li>
          ))}
        </ol>
      )}
    </PortfolioCard>
  );
}
