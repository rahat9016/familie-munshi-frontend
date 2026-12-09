"use client";

import { Checkbox } from "@/src/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import { IIssue, ISupplierPo } from "@/src/types/styleWorkspace";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

/** Shows only the selected POs; click to pick from all of them. */
export function PoCell({
  selected,
  options,
  onChange,
}: {
  selected: string[];
  options: string[];
  onChange: (pos: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const shown = options.filter((o) => o.includes(query.trim()));

  return (
    <Popover onOpenChange={(open) => !open && setQuery("")}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Select POs"
          className="flex min-h-8 w-full items-start justify-between gap-1 rounded-md px-1 py-1.5 text-left text-xs hover:bg-light"
        >
          {selected.length ? (
            <span className="text-primary">
              {selected.map((po) => (
                <span key={po} className="block">
                  {po}
                </span>
              ))}
            </span>
          ) : (
            <span className="text-secondary-gary/60">Select PO</span>
          )}
          <ChevronDown className="mt-0.5 size-3 shrink-0 text-secondary-gary" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 bg-white p-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search PO…"
          className="mb-1 h-8 w-full rounded-md border border-light-dark px-2 text-xs outline-none focus:border-primary"
        />
        <div className="max-h-56 overflow-y-auto">
          {shown.length === 0 && (
            <p className="px-2 py-3 text-center text-xs text-secondary-gary">
              No POs found
            </p>
          )}
          {shown.map((po) => (
            <label
              key={po}
              className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-xs text-secondary hover:bg-light"
            >
              <Checkbox
                checked={selected.includes(po)}
                onCheckedChange={(on) =>
                  onChange(
                    on === true
                      ? [...selected, po]
                      : selected.filter((x) => x !== po)
                  )
                }
              />
              {po}
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

const DATE =
  "h-8 w-full rounded-md border border-transparent bg-transparent px-1 text-xs text-secondary outline-none hover:border-light-dark focus:border-primary";

/**
 * Actual time of arrival: one date per selected PO (the same date as on
 * Sourcing → Orders), or a single date while no PO is selected.
 */
export function ActualTaCell({
  issue,
  pos,
  onIssueDate,
  onPoDate,
}: {
  issue: IIssue;
  pos: ISupplierPo[];
  onIssueDate: (date: string) => void;
  onPoDate: (poId: string, date: string) => void;
}) {
  const linked = pos.filter((p) => issue.pos.includes(p.po));
  if (!linked.length)
    return (
      <input
        type="date"
        aria-label="Actual TA"
        value={issue.actualTa ?? ""}
        onChange={(e) => onIssueDate(e.target.value)}
        className={DATE}
      />
    );
  return (
    <span className="block space-y-1">
      {linked.map((p) => (
        <span key={p.id} className="block">
          {linked.length > 1 && (
            <span className="block px-1 text-[10px] text-secondary-gary">
              {p.po}
            </span>
          )}
          <input
            type="date"
            aria-label={`Actual TA of PO ${p.po}`}
            value={p.actualTa}
            onChange={(e) => onPoDate(p.id, e.target.value)}
            className={DATE}
          />
        </span>
      ))}
    </span>
  );
}
