"use client";

import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { cn } from "@/src/lib/utils";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import Thumb from "../../../shared/Thumb";
import { AddFromChartModalProps } from "../types";

/** Copy every row (POMs + dividers + values) from another template. */
export default function AddFromChartModal({
  isOpen,
  templates,
  onAdd,
  onClose,
}: AddFromChartModalProps) {
  const [query, setQuery] = useState("");
  const [pickedId, setPickedId] = useState<string>();

  // Start clean next time it opens.
  const reset = () => {
    setQuery("");
    setPickedId(undefined);
  };
  const close = () => {
    reset();
    onClose();
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter(
      (t) =>
        t.rows.length > 0 &&
        (!q || `${t.name} ${t.category} ${t.fit}`.toLowerCase().includes(q))
    );
  }, [templates, query]);

  const picked = templates.find((t) => t.id === pickedId);

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && close()}>
      <DialogContent className="flex h-[80vh] max-h-[80vh] flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-light-dark px-6 py-4 text-left">
          <DialogTitle className="text-xl font-semibold text-secondary">
            New from Size Chart
          </DialogTitle>
          <DialogDescription className="text-sm text-secondary-gary">
            Rows are appended; values copy for sizes both charts share.
          </DialogDescription>
        </DialogHeader>

        <div className="border-b border-light-dark px-6 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-gary" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search template..."
              className="h-10 bg-light pl-9"
            />
          </div>
        </div>

        <ul
          className="min-h-0 flex-1 divide-y divide-light-dark overflow-y-auto"
          role="radiogroup"
        >
          {visible.length === 0 && (
            <li className="p-10 text-center text-sm text-secondary-gary">
              No other templates with POM rows.
            </li>
          )}
          {visible.map((t) => {
            const on = t.id === pickedId;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPickedId(t.id)}
                  className={cn(
                    "flex w-full items-center gap-3 px-6 py-3 text-left transition-colors",
                    on
                      ? "bg-primary/5 ring-1 ring-inset ring-primary/40"
                      : "hover:bg-light/60"
                  )}
                >
                  <Thumb src={t.image} alt={t.name} className="size-10" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-secondary">
                      {t.name}
                    </span>
                    <span className="block text-xs text-secondary-gary">
                      {t.category} · {t.fit} · {t.division}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-secondary-gary">
                    {t.rows.length} rows
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-end gap-3 border-t border-light-dark px-6 py-4">
          <Button
            type="button"
            onClick={close}
            className="h-11 cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!picked}
            onClick={() => {
              if (!picked) return;
              onAdd(picked);
              reset();
            }}
            className="h-11 bg-primary px-6 text-white hover:bg-primary/90"
          >
            Copy rows
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
