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
import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import Thumb from "../../../shared/Thumb";
import { POMS_ROUTE } from "../../../utils/sizeChartUtils";
import { comparePomCode } from "../../../Poms/utils/pomFormData";
import { AddFromPomModalProps } from "../types";

/** Pick active POMs from the gallery → appended as chart rows. */
export default function AddFromPomModal({
  isOpen,
  poms,
  usedPomIds,
  onAdd,
  onClose,
}: AddFromPomModalProps) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());

  // Start clean next time it opens.
  const reset = () => {
    setQuery("");
    setPicked(new Set());
  };
  const close = () => {
    reset();
    onClose();
  };

  const active = useMemo(
    () => poms.filter((p) => p.active).sort(comparePomCode),
    [poms]
  );
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? active.filter((p) =>
          `${p.code} ${p.description}`.toLowerCase().includes(q)
        )
      : active;
  }, [active, query]);

  const used = new Set(usedPomIds);
  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && close()}>
      <DialogContent className="flex h-[80vh] max-h-[80vh] flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-light-dark px-6 py-4 text-left">
          <DialogTitle className="text-xl font-semibold text-secondary">
            New from POM
          </DialogTitle>
          <DialogDescription className="text-sm text-secondary-gary">
            Only active POMs are listed.{" "}
            <Link href={POMS_ROUTE} className="text-primary underline">
              Manage POMs
            </Link>
          </DialogDescription>
        </DialogHeader>

        <div className="border-b border-light-dark px-6 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-gary" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search POM number or description..."
              className="h-10 bg-light pl-9"
            />
          </div>
        </div>

        <ul className="min-h-0 flex-1 divide-y divide-light-dark overflow-y-auto">
          {visible.length === 0 && (
            <li className="p-10 text-center text-sm text-secondary-gary">
              No active POMs found.
            </li>
          )}
          {visible.map((p) => {
            const on = picked.has(p.id);
            return (
              <li key={p.id}>
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 px-6 py-2.5 transition-colors",
                    on ? "bg-primary/5" : "hover:bg-light/60"
                  )}
                >
                  <Checkbox checked={on} onCheckedChange={() => toggle(p.id)} />
                  <Thumb
                    src={p.image}
                    alt={`POM ${p.code}`}
                    className="size-10"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-sm font-semibold text-secondary">
                      {p.code}
                    </span>
                    <span className="block truncate text-xs text-secondary-gary">
                      {p.description}
                    </span>
                  </span>
                  {used.has(p.id) && (
                    <span className="rounded-full bg-light px-2 py-0.5 text-[11px] text-secondary-gary">
                      In chart
                    </span>
                  )}
                </label>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-between gap-3 border-t border-light-dark px-6 py-4">
          <span className="text-sm text-secondary-gary">
            {picked.size} selected
          </span>
          <div className="flex gap-3">
            <Button
              type="button"
              onClick={close}
              className="h-11 cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!picked.size}
              onClick={() => {
                onAdd(active.filter((p) => picked.has(p.id)));
                reset();
              }}
              className="h-11 bg-primary px-6 text-white hover:bg-primary/90"
            >
              Add {picked.size || ""} POM{picked.size === 1 ? "" : "s"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
