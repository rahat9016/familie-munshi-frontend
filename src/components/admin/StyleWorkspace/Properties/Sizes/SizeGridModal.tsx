"use client";

import { sizeCellKey } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { Button } from "@/src/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { Check } from "lucide-react";
import { useState } from "react";
import { SizeModalProps } from "./types";

const CELL = "border border-light-dark px-3 py-2 text-center text-xs";

/** Length × Size grid; a click on a box adds or removes that size. */
export default function SizeGridModal({ options, initial, locked, onSave, onClose }: SizeModalProps) {
  const [picked, setPicked] = useState(initial);
  const twoDimensional = options.lengths[0] !== "";
  const toggle = (key: string) => setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]));

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-secondary">Sizes</DialogTitle>
          <p className="text-xs text-secondary-gary">For this style only. The size range itself does not change.</p>
        </DialogHeader>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-secondary">
            <thead className="bg-[#E3E8F2] font-semibold">
              <tr>
                {twoDimensional && <th rowSpan={2} className={`${CELL} text-left`}>Length</th>}
                <th colSpan={options.sizes.length} className={`${CELL} text-left`}>Size</th>
              </tr>
              <tr>{options.sizes.map((s) => <th key={s} className={CELL}>{s}</th>)}</tr>
            </thead>
            <tbody>
              {options.lengths.map((length) => (
                <tr key={length}>
                  {twoDimensional && <th className={`${CELL} bg-[#E3E8F2] text-left`}>{length}</th>}
                  {options.sizes.map((size) => {
                    const key = sizeCellKey(size, length);
                    const on = picked.includes(key);
                    return (
                      <td key={key} className="border border-light-dark p-0">
                        <button
                          type="button"
                          aria-label={key}
                          aria-pressed={on}
                          disabled={locked}
                          onClick={() => toggle(key)}
                          className="flex h-9 w-full min-w-10 items-center justify-center text-sky-600 hover:bg-sky-50 disabled:cursor-not-allowed"
                        >
                          {on && <Check className="size-4" />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-end gap-2">
          <span className="mr-auto text-xs text-secondary-gary">{picked.length} sizes selected</span>
          <Button type="button" variant="outline" onClick={onClose}>Close</Button>
          {!locked && (
            <Button type="button" disabled={!picked.length} onClick={() => onSave(picked)} className="bg-primary text-white hover:bg-primary/90">Save</Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
