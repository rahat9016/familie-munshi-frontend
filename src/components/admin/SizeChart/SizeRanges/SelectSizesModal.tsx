"use client";

import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { cn } from "@/src/lib/utils";
import { SIZE_TYPE_KEYS, SIZE_TYPE_LABELS } from "@/src/types/sizeChart";
import { Check, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SIZES_ROUTE } from "../utils/sizeChartUtils";
import { SelectSizesModalProps } from "./types";

/**
 * "Select Sizes" portal: tick sizes of one dimension on the left, review /
 * remove them in "Selection Overview" on the right, Save.
 */
export default function SelectSizesModal({
  dimension,
  sizes,
  selected,
  onSave,
  onClose,
}: SelectSizesModalProps) {
  const isOpen = !!dimension;
  const [draft, setDraft] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (isOpen) {
      setDraft(selected);
      setQuery("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, dimension]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sizes;
    return sizes.filter((s) =>
      [s.name, ...Object.values(s.sizeTypes)]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [sizes, query]);

  const picked = new Set(draft);
  // Keep overview in master order.
  const ordered = sizes.map((s) => s.name).filter((n) => picked.has(n));
  const allVisible =
    visible.length > 0 && visible.every((s) => picked.has(s.name));

  const toggle = (name: string, on: boolean) =>
    setDraft((prev) =>
      on ? [...new Set([...prev, name])] : prev.filter((n) => n !== name)
    );

  const toggleVisible = () =>
    setDraft((prev) => {
      const names = visible.map((s) => s.name);
      return allVisible
        ? prev.filter((n) => !names.includes(n))
        : [...new Set([...prev, ...names])];
    });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex h-[85vh] max-h-[85vh] flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-4xl">
        <DialogHeader className="border-b border-light-dark px-6 py-4 text-left">
          <DialogTitle className="text-xl font-semibold text-secondary">
            Select {dimension === "Size" ? "Sizes" : dimension}
          </DialogTitle>
          <DialogDescription className="text-sm text-secondary-gary">
            Showing {dimension} values from the master size list.
          </DialogDescription>
        </DialogHeader>

        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[1fr_17rem]">
          {/* Left: master list */}
          <div className="flex min-h-0 flex-col">
            <div className="border-b border-light-dark px-6 py-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-gary" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sizes..."
                  className="h-10 bg-light pl-9"
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {sizes.length === 0 ? (
                <div className="p-10 text-center text-sm text-secondary-gary">
                  No {dimension} sizes yet.{" "}
                  <Link href={SIZES_ROUTE} className="text-primary underline">
                    Add them in Sizes
                  </Link>
                  .
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="sticky top-0 z-10 bg-light text-left text-[11px] uppercase tracking-wide text-secondary-gary">
                    <tr>
                      <th className="w-12 px-4 py-2.5">
                        <Checkbox
                          checked={allVisible}
                          onCheckedChange={toggleVisible}
                          aria-label="Select all visible"
                        />
                      </th>
                      <th className="px-2 py-2.5 font-semibold">Size</th>
                      <th className="px-2 py-2.5 font-semibold">Dimension</th>
                      <th className="px-2 py-2.5 font-semibold">Size Type</th>
                      <th className="px-2 py-2.5 text-center font-semibold">
                        Price Tag
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((s) => {
                      const on = picked.has(s.name);
                      const types = SIZE_TYPE_KEYS.filter(
                        (k) => s.sizeTypes[k]
                      );
                      return (
                        <tr
                          key={s.id}
                          onClick={() => toggle(s.name, !on)}
                          className={cn(
                            "cursor-pointer border-b border-light-dark/60 transition-colors",
                            on ? "bg-primary/5" : "hover:bg-light/60"
                          )}
                        >
                          <td className="px-4 py-2">
                            <Checkbox
                              checked={on}
                              onClick={(e) => e.stopPropagation()}
                              onCheckedChange={(v) =>
                                toggle(s.name, v === true)
                              }
                              aria-label={`Select ${s.name}`}
                            />
                          </td>
                          <td className="px-2 py-2 font-semibold text-secondary">
                            {s.name}
                          </td>
                          <td className="px-2 py-2 text-secondary-gary">
                            {s.dimensionType}
                          </td>
                          <td className="px-2 py-2 text-xs text-secondary-gary">
                            {types.length
                              ? types
                                  .map(
                                    (k) =>
                                      `${SIZE_TYPE_LABELS[k]} ${s.sizeTypes[k]}`
                                  )
                                  .join(" · ")
                              : "—"}
                          </td>
                          <td className="px-2 py-2 text-center">
                            {s.priceTag && (
                              <Check className="mx-auto size-4 text-primary" />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
            <div className="border-t border-light-dark px-6 py-2 text-xs text-secondary-gary">
              Displaying {visible.length} of {sizes.length} results
            </div>
          </div>

          {/* Right: selection overview */}
          <aside className="flex min-h-0 flex-col border-t border-light-dark bg-light/50 md:border-l md:border-t-0">
            <p className="px-4 pt-4 text-sm font-semibold text-secondary">
              Selection Overview
            </p>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
              {ordered.length === 0 ? (
                <p className="text-xs text-secondary-gary">
                  Nothing selected yet.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {ordered.map((name) => (
                    <li
                      key={name}
                      className="flex items-center justify-between rounded-md border border-light-dark bg-white px-3 py-1.5 text-sm text-secondary"
                    >
                      {name}
                      <button
                        type="button"
                        aria-label={`Remove ${name}`}
                        onClick={() => toggle(name, false)}
                        className="text-secondary-gary hover:text-rose-500"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-light-dark px-4 py-3 text-xs">
              <span className="font-medium text-secondary">
                {ordered.length} items selected
              </span>
              <button
                type="button"
                disabled={!ordered.length}
                onClick={() => setDraft([])}
                className="text-primary underline disabled:text-secondary-gary disabled:no-underline"
              >
                Clear All
              </button>
            </div>
          </aside>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-light-dark px-6 py-4">
          <Button
            type="button"
            onClick={onClose}
            className="h-11 cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => onSave(ordered)}
            className="h-11 bg-primary px-6 text-white hover:bg-primary/90"
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
