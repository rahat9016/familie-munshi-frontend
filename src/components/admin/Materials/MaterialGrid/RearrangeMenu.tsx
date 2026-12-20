"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { ChevronDown, GripVertical, RotateCcw } from "lucide-react";
import { useState } from "react";

interface RearrangeMenuProps {
  order: string[];
  labels: Record<string, string>;
  onChange: (order: string[]) => void;
  onReset: () => void;
  /** Extra classes for the trigger button, e.g. a compact toolbar. */
  className?: string;
}

/** Toolbar "Re-arrange": drag column names up/down to reorder the whole table. */
export default function RearrangeMenu({ order, labels, onChange, onReset, className }: RearrangeMenuProps) {
  const [dragKey, setDragKey] = useState<string>();
  const [overKey, setOverKey] = useState<string>();

  const drop = (target: string) => {
    if (!dragKey || dragKey === target) return;
    const next = order.filter((k) => k !== dragKey);
    next.splice(next.indexOf(target), 0, dragKey);
    onChange(next);
  };

  const move = (key: string, delta: number) => {
    const i = order.indexOf(key);
    const j = i + delta;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex h-11 items-center gap-6 rounded-md border border-light-dark bg-white px-3 text-sm text-secondary-gary hover:border-primary",
            className
          )}
        >
          <span>
            Re-arrange: <span className="text-secondary-dark">Columns</span>
          </span>
          <ChevronDown className="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 bg-white p-2">
        <button
          type="button"
          onClick={onReset}
          className="mb-1 flex w-full items-center gap-2 rounded-md bg-cyan-50 px-3 py-2 text-left text-sm font-medium text-secondary hover:bg-cyan-100"
        >
          <RotateCcw className="size-3.5" /> Default order
        </button>
        <p className="px-2 pb-1 text-[11px] text-secondary-gary">Drag a column (or use ↑ ↓ keys) to move it.</p>
        <ul className="max-h-80 overflow-y-auto" aria-label="Column order">
          {order.map((key) => (
            <li
              key={key}
              draggable
              tabIndex={0}
              onDragStart={() => setDragKey(key)}
              onDragOver={(e) => {
                e.preventDefault();
                setOverKey(key);
              }}
              onDrop={() => drop(key)}
              onDragEnd={() => {
                setDragKey(undefined);
                setOverKey(undefined);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  move(key, -1);
                }
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  move(key, 1);
                }
              }}
              className={cn(
                "flex cursor-grab items-center gap-2 rounded-md px-2 py-1.5 text-sm text-secondary outline-none hover:bg-light focus:bg-light",
                dragKey === key && "opacity-40",
                overKey === key && dragKey !== key && "border-t-2 border-primary"
              )}
            >
              <GripVertical className="size-4 shrink-0 text-secondary-gary" />
              {labels[key]}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
