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
import { ArrowLeft, CornerDownLeft, Search } from "lucide-react";
import { useMemo, useState } from "react";
import Thumb from "../../../shared/Thumb";
import { AddFromChartModalProps, ChartSource } from "../types";

const COPY: Record<
  ChartSource,
  { title: string; search: string; empty: string }
> = {
  chart: {
    title: "New from Size Chart",
    search: "Search size chart...",
    empty: "No approved size charts with POM rows yet.",
  },
  template: {
    title: "New from Size Chart Template",
    search: "Search template...",
    empty: "No other templates with POM rows.",
  },
};

/**
 * Step 1: pick a size chart / template → "Enter".
 * Step 2: tick the POM rows (and dividers) to take → "Save" appends them.
 * Values copy for sizes both charts share.
 */
export default function AddFromChartModal({
  source,
  templates,
  onAdd,
  onClose,
}: AddFromChartModalProps) {
  const [query, setQuery] = useState("");
  const [pickedId, setPickedId] = useState<string>();
  const [entered, setEntered] = useState(false);
  const [rowQuery, setRowQuery] = useState("");
  const [ticked, setTicked] = useState<Set<string>>(new Set());

  // Start clean next time it opens.
  const reset = () => {
    setQuery("");
    setPickedId(undefined);
    setEntered(false);
    setRowQuery("");
    setTicked(new Set());
  };
  const close = () => {
    reset();
    onClose();
  };

  const copy = COPY[source ?? "template"];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter(
      (t) =>
        t.rows.length > 0 &&
        (!q || `${t.name} ${t.category} ${t.fit}`.toLowerCase().includes(q))
    );
  }, [templates, query]);

  const picked = templates.find((t) => t.id === pickedId);

  const visibleRows = useMemo(() => {
    const q = rowQuery.trim().toLowerCase();
    const rows = picked?.rows ?? [];
    return q
      ? rows.filter((r) =>
          `${r.pomCode} ${r.description} ${r.specialDescription}`
            .toLowerCase()
            .includes(q)
        )
      : rows;
  }, [picked, rowQuery]);

  const enter = (id: string) => {
    const t = templates.find((x) => x.id === id);
    if (!t) return;
    setPickedId(id);
    setEntered(true);
    setRowQuery("");
    // Everything ticked by default — untick what isn't needed.
    setTicked(new Set(t.rows.map((r) => r.id)));
  };

  const toggle = (id: string) =>
    setTicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allVisibleTicked =
    visibleRows.length > 0 && visibleRows.every((r) => ticked.has(r.id));
  const toggleAll = () =>
    setTicked((prev) => {
      const next = new Set(prev);
      visibleRows.forEach((r) =>
        allVisibleTicked ? next.delete(r.id) : next.add(r.id)
      );
      return next;
    });

  const tickedRows = picked?.rows.filter((r) => ticked.has(r.id)) ?? [];
  const tickedPoms = tickedRows.filter((r) => r.kind === "pom").length;

  const save = () => {
    if (!picked || !tickedRows.length) return;
    onAdd(picked, tickedRows);
    reset();
  };

  return (
    <Dialog open={!!source} onOpenChange={(o) => !o && close()}>
      <DialogContent className="flex h-[80vh] max-h-[80vh] flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-light-dark px-6 py-4 text-left">
          <DialogTitle className="flex items-center gap-2 text-xl font-semibold text-secondary">
            {entered && (
              <button
                type="button"
                aria-label="Back to list"
                onClick={() => setEntered(false)}
                className="inline-flex size-8 items-center justify-center rounded-md text-secondary-gary hover:bg-light hover:text-secondary"
              >
                <ArrowLeft className="size-4" />
              </button>
            )}
            <span className="truncate">
              {entered && picked ? picked.name : copy.title}
            </span>
          </DialogTitle>
          <DialogDescription className="text-sm text-secondary-gary">
            {entered
              ? "Tick the POMs to add, then Save. Values copy for sizes both charts share."
              : "Pick one and press Enter to see its POMs."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 border-b border-light-dark px-6 py-3">
          {entered && (
            <Checkbox
              checked={allVisibleTicked}
              onCheckedChange={toggleAll}
              aria-label="Select all rows"
              className="size-5"
            />
          )}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-gary" />
            <Input
              value={entered ? rowQuery : query}
              onChange={(e) =>
                entered
                  ? setRowQuery(e.target.value)
                  : setQuery(e.target.value)
              }
              placeholder={entered ? "Search POM or description..." : copy.search}
              className="h-10 bg-light pl-9"
            />
          </div>
        </div>

        {!entered ? (
          <ul
            className="min-h-0 flex-1 divide-y divide-light-dark overflow-y-auto"
            role="radiogroup"
          >
            {visible.length === 0 && (
              <li className="p-10 text-center text-sm text-secondary-gary">
                {copy.empty}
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
                    onDoubleClick={() => enter(t.id)}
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
        ) : (
          <ul className="min-h-0 flex-1 divide-y divide-light-dark overflow-y-auto">
            {visibleRows.length === 0 && (
              <li className="p-10 text-center text-sm text-secondary-gary">
                No rows match.
              </li>
            )}
            {visibleRows.map((r) => {
              const on = ticked.has(r.id);
              return (
                <li key={r.id}>
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 px-6 py-2.5 transition-colors",
                      r.kind === "divider" && "bg-light/60",
                      on ? "bg-primary/5" : "hover:bg-light/60"
                    )}
                  >
                    <Checkbox
                      checked={on}
                      onCheckedChange={() => toggle(r.id)}
                      className="mt-0.5 size-5"
                    />
                    {r.kind === "divider" ? (
                      <span className="text-sm font-semibold text-secondary">
                        {r.description || "Section"}
                        <span className="ml-2 text-xs font-normal text-secondary-gary">
                          divider
                        </span>
                      </span>
                    ) : (
                      <span className="grid min-w-0 flex-1 grid-cols-[4.5rem_1fr] gap-x-3">
                        <span className="font-mono text-sm font-semibold text-primary">
                          {r.pomCode || "—"}
                        </span>
                        <span className="min-w-0 text-sm text-secondary">
                          {r.description || "—"}
                          {r.specialDescription && (
                            <span className="block text-xs text-secondary-gary">
                              {r.specialDescription}
                            </span>
                          )}
                        </span>
                      </span>
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-light-dark px-6 py-4">
          <span className="text-xs text-secondary-gary">
            {entered && `${tickedPoms} POM${tickedPoms === 1 ? "" : "s"} selected`}
          </span>
          <div className="flex gap-3">
            <Button
              type="button"
              onClick={close}
              className="h-11 cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
            >
              Cancel
            </Button>
            {entered ? (
              <Button
                type="button"
                disabled={!tickedRows.length}
                onClick={save}
                className="h-11 bg-primary px-6 text-white hover:bg-primary/90"
              >
                Save
              </Button>
            ) : (
              <Button
                type="button"
                disabled={!picked}
                onClick={() => pickedId && enter(pickedId)}
                className="h-11 gap-2 bg-primary px-6 text-white hover:bg-primary/90"
              >
                Enter <CornerDownLeft className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
