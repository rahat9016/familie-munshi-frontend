"use client";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/src/components/ui/dropdown-menu";
import { cn } from "@/src/lib/utils";
import { EllipsisVertical } from "lucide-react";
import { CellMenuProps } from "./types";

/** Small ⋮ menu for the tight cells of the portfolio (rows, box columns, lines). */
export default function CellMenu({ items, label, className, children }: CellMenuProps) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {children ?? (
          <button
            type="button"
            aria-label={label}
            className={cn("flex w-6 shrink-0 cursor-pointer items-center justify-center text-secondary-dark hover:bg-amber-100", className)}
          >
            <EllipsisVertical className="size-4" />
          </button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 overflow-hidden rounded-lg border border-light-dark bg-white p-0 shadow-lg">
        {items
          .filter((i) => !i.hidden)
          .map((item) => (
            <DropdownMenuItem
              key={item.label}
              disabled={item.disabled}
              onSelect={item.onSelect}
              className={cn(
                "cursor-pointer gap-2 rounded-none border-b border-light-dark px-3 py-2 text-sm last:border-b-0",
                item.danger ? "text-red-600 focus:bg-red-50" : "text-secondary focus:bg-primary/5"
              )}
            >
              {item.label}
            </DropdownMenuItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
