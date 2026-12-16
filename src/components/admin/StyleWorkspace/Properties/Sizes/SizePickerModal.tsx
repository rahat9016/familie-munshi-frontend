"use client";

import { sizeCellKey } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { Search, X } from "lucide-react";
import { useState } from "react";
import { inOrder } from "../utils/styleSizes";
import { SizeModalProps } from "./types";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary";
const TD = "border-b border-light-dark/60 px-3 py-2 text-xs text-secondary";

/** Select Sizes: list on the left, what is selected on the right. */
export default function SizePickerModal({ options, master, initial, onSave, onClose }: SizeModalProps) {
  const [picked, setPicked] = useState(initial);
  const [query, setQuery] = useState("");
  const toggle = (key: string) => setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]));

  const all = options.sizes.flatMap((size) =>
    options.lengths.map((length) => ({
      key: sizeCellKey(size, length),
      dimension: length ? "Size / Length" : "Size",
      us: master.find((s) => s.name === size && s.dimensionType === "Size")?.sizeTypes.US ?? "",
    }))
  );
  const rows = all.map((r, i) => ({ ...r, order: i + 1 })).filter((r) => r.key.toLowerCase().includes(query.trim().toLowerCase()));
  const allOn = rows.length > 0 && rows.every((r) => picked.includes(r.key));

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col bg-white sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-secondary">Select Sizes</DialogTitle>
          <p className="text-xs text-secondary-gary">For this style only. The size range itself does not change.</p>
        </DialogHeader>
        <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-[minmax(0,1fr)_14rem]">
          <div className="flex min-h-0 flex-col gap-2">
            <label className="flex h-9 items-center gap-2 rounded-md border border-light-dark px-3">
              <Search className="size-4 text-secondary-gary" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search size…" className="h-full flex-1 bg-transparent text-sm outline-none" />
            </label>
            <div className="max-h-[50vh] overflow-auto rounded-md border border-light-dark">
              <table className="w-full border-collapse">
                <thead className="sticky top-0 z-10 bg-[#E3E8F2]">
                  <tr>
                    <th className={cn(TH, "w-10")}>
                      <Checkbox
                        aria-label="Select all"
                        checked={allOn}
                        onCheckedChange={() =>
                          setPicked((p) => (allOn ? p.filter((k) => !rows.some((r) => r.key === k)) : [...new Set([...p, ...rows.map((r) => r.key)])]))
                        }
                      />
                    </th>
                    {["Size", "Dimension Type", "US Label", "Sort Order"].map((h) => <th key={h} className={TH}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const on = picked.includes(r.key);
                    return (
                      <tr key={r.key} onClick={() => toggle(r.key)} className={cn("cursor-pointer", on ? "bg-sky-50" : "hover:bg-light/50")}>
                        <td className={TD}><Checkbox checked={on} aria-label={`Select ${r.key}`} /></td>
                        <td className={TD}>{r.key}</td>
                        <td className={TD}>{r.dimension}</td>
                        <td className={TD}>{r.us}</td>
                        <td className={TD}>{r.order}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-secondary-gary">Displaying {rows.length} of {all.length} results</p>
          </div>

          <aside className="flex min-h-0 flex-col rounded-md bg-[#EEF1F7] p-3">
            <h3 className="mb-2 text-sm font-semibold text-secondary">Selection Overview</h3>
            <ul className="max-h-[45vh] flex-1 space-y-1 overflow-y-auto">
              {inOrder(picked, options).map((key) => (
                <li key={key} className="flex items-center justify-between rounded bg-white px-2 py-1.5 text-xs text-secondary">
                  {key}
                  <button type="button" aria-label={`Remove ${key}`} onClick={() => toggle(key)} className="text-secondary-gary hover:text-rose-500">
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-between border-t border-light-dark pt-2 text-xs">
              <b className="text-secondary">{picked.length} Items Selected</b>
              <button type="button" onClick={() => setPicked([])} className="text-sky-700 hover:underline">Clear All</button>
            </div>
          </aside>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" disabled={!picked.length} onClick={() => onSave(picked)} className="bg-primary text-white hover:bg-primary/90">Save</Button>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
