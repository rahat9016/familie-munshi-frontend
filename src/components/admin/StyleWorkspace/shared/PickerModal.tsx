"use client";

import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { Search } from "lucide-react";
import { ReactNode, useMemo, useState } from "react";

export interface PickerColumn<T> {
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface PickerModalProps<T> {
  open: boolean;
  title: string;
  rows: T[];
  rowKey: (row: T) => string;
  columns: PickerColumn<T>[];
  /** Text matched by the search box. */
  searchText?: (row: T) => string;
  /** Group header per row (rows must already be sorted by group). */
  groupBy?: (row: T) => string;
  single?: boolean;
  initialSelected?: string[];
  description?: ReactNode;
  saveLabel?: string;
  /** Why a row can't be picked (shown greyed out); undefined = it can. */
  disabledReason?: (row: T) => string | undefined;
  /** Second button beside Save, e.g. "Next". */
  extraAction?: { label: string; onClick: (selected: T[]) => void };
  /** Shows a Back button (wizards). */
  onBack?: () => void;
  wide?: boolean;
  /** Save also works with nothing ticked (to empty a box). */
  allowEmpty?: boolean;
  onSave: (selected: T[]) => void;
  onClose: () => void;
}

/**
 * Generic "tick rows → Save" picker (Select Data Sheets, New from POM,
 * Select BOM Section, Move From …). Mount it with a `key` to reset selection.
 */
export default function PickerModal<T>({
  open,
  title,
  rows,
  rowKey,
  columns,
  searchText,
  groupBy,
  single = false,
  initialSelected = [],
  description,
  saveLabel = "Save",
  disabledReason,
  extraAction,
  onBack,
  wide = true,
  allowEmpty = false,
  onSave,
  onClose,
}: PickerModalProps<T>) {
  const [selected, setSelected] = useState<string[]>(initialSelected);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !searchText) return rows;
    return rows.filter((r) => searchText(r).toLowerCase().includes(q));
  }, [rows, query, searchText]);

  const toggle = (key: string) =>
    setSelected((prev) =>
      single ? [key] : prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );

  const pickable = visible.filter((r) => !disabledReason?.(r));
  const picked = () => rows.filter((r) => selected.includes(rowKey(r)));
  const allOn = pickable.length > 0 && pickable.every((r) => selected.includes(rowKey(r)));
  const toggleAll = () =>
    setSelected((prev) =>
      allOn
        ? prev.filter((k) => !pickable.some((r) => rowKey(r) === k))
        : [...new Set([...prev, ...pickable.map(rowKey)])]
    );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className={cn(
          "flex max-h-[90vh] flex-col gap-3 bg-white",
          wide ? "sm:max-w-5xl" : "sm:max-w-xl"
        )}
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-secondary">{title}</DialogTitle>
        </DialogHeader>
        {description && <div className="text-xs text-secondary-gary">{description}</div>}
        {searchText && (
          <label className="flex h-10 items-center gap-2 rounded-md border border-light-dark px-3">
            <Search className="size-4 text-secondary-gary" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              className="h-full flex-1 bg-transparent text-sm outline-none"
            />
          </label>
        )}
        <div className="min-h-0 flex-1 overflow-auto rounded-md border border-light-dark">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-[#E3E8F2]">
              <tr className="text-left text-xs font-semibold text-secondary">
                <th className="w-10 border-b border-light-dark px-3 py-2">
                  {!single && (
                    <Checkbox checked={allOn} onCheckedChange={toggleAll} aria-label="Select all" />
                  )}
                </th>
                {columns.map((c) => (
                  <th key={c.header} className={cn("border-b border-light-dark px-3 py-2", c.className)}>
                    {c.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 1} className="p-10 text-center text-secondary-gary">
                    No Results Found
                  </td>
                </tr>
              )}
              {visible.map((row, i) => {
                const key = rowKey(row);
                const on = selected.includes(key);
                const blocked = disabledReason?.(row);
                const group = groupBy?.(row);
                const showGroup = group !== undefined && (i === 0 || groupBy?.(visible[i - 1]) !== group);
                return (
                  <PickerRow key={key}>
                    {showGroup && (
                      <tr className="bg-light/70">
                        <td colSpan={columns.length + 1} className="px-3 py-1.5 text-xs font-semibold text-secondary">
                          {group} ({visible.filter((r) => groupBy?.(r) === group).length})
                        </td>
                      </tr>
                    )}
                    <tr
                      onClick={() => !blocked && toggle(key)}
                      title={blocked}
                      aria-disabled={!!blocked}
                      className={cn(
                        "border-b border-light-dark/60",
                        blocked ? "cursor-not-allowed opacity-45" : "cursor-pointer",
                        blocked ? "" : on ? "bg-sky-50" : "hover:bg-light/40"
                      )}
                    >
                      <td className="px-3 py-2">
                        <Checkbox checked={on} disabled={!!blocked} aria-label={`Select ${key}`} />
                      </td>
                      {columns.map((c) => (
                        <td key={c.header} className={cn("px-3 py-2 align-top text-secondary", c.className)}>
                          {c.render(row)}
                        </td>
                      ))}
                    </tr>
                  </PickerRow>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-secondary-gary">
            Displaying {visible.length} results · {selected.length} selected
          </span>
          <div className="flex gap-2">
            {onBack && (
              <Button type="button" variant="outline" onClick={onBack}>
                Back
              </Button>
            )}
            {extraAction && (
              <Button
                type="button"
                variant="outline"
                disabled={selected.length === 0}
                onClick={() => extraAction.onClick(picked())}
              >
                {extraAction.label}
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!allowEmpty && selected.length === 0}
              onClick={() => onSave(picked())}
              className="bg-primary text-white hover:bg-primary/90"
            >
              {saveLabel}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function PickerRow({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
