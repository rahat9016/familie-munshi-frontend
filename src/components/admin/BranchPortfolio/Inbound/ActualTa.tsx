"use client";

import { useState } from "react";
import CellMenu from "../CellMenu";
import { poLabel } from "../hooks/usePortfolioStore";
import PortfolioCard from "../PortfolioCard";
import { ActualTaProps } from "../types";

/** Actual TA: received Supplier POs (Style.PO) and their quantities; the green sum is all of them. */
export default function ActualTa({ received, onAdd, onEdit, onDelete }: ActualTaProps) {
  const [search, setSearch] = useState("");
  const total = received.reduce((s, r) => s + r.qty, 0);
  const rows = received.filter((r) => poLabel(r).toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <PortfolioCard title="Actual TA" rounded testId="actual-ta">
      <p data-testid="actual-ta-total" className="border-b-2 border-amber-400 py-1 text-center text-xl font-bold text-emerald-600">
        {total}
      </p>
      <div className="flex gap-2 border-b border-amber-300 p-1.5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search"
          aria-label="Search received POs"
          className="h-8 min-w-0 flex-1 rounded border border-amber-400 px-2 text-sm outline-none focus:border-primary"
        />
        <button type="button" onClick={onAdd} className="h-8 shrink-0 cursor-pointer rounded border border-slate-300 bg-slate-100 px-2 text-xs font-semibold text-secondary-dark hover:bg-slate-200">
          + ADD PO
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="px-3 py-4 text-center text-xs text-secondary-gary">{received.length ? "No PO matches" : "No PO received yet"}</p>
      ) : (
        <ol className="divide-y divide-amber-300">
          {rows.map((r, i) => (
            <li key={r.id} data-testid="ta-row" className="flex items-stretch text-sm">
              <span className="flex-1 px-3 py-1.5 font-semibold text-secondary-dark">
                {i + 1}. {poLabel(r)}
              </span>
              <span className="w-20 border-l border-amber-300 px-2 py-1.5 text-right font-semibold text-emerald-600">{r.qty}</span>
              <CellMenu
                label={`${poLabel(r)} actions`}
                items={[
                  { label: "Edit", onSelect: () => onEdit(r) },
                  { label: "Delete", onSelect: () => onDelete(r), danger: true },
                ]}
              />
            </li>
          ))}
        </ol>
      )}
    </PortfolioCard>
  );
}
