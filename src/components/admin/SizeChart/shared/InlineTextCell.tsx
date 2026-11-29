"use client";

import { cn } from "@/src/lib/utils";
import { KeyboardEvent, useState } from "react";

interface InlineTextCellProps {
  value: string;
  onCommit: (next: string) => void;
  placeholder?: string;
  /** Strip everything but digits / separators while typing. */
  numeric?: boolean;
  maxLength?: number;
  className?: string;
  ariaLabel?: string;
  align?: "left" | "center";
}

/**
 * Borderless table input: looks like text, edits in place, commits on
 * blur / Enter, Esc restores.
 */
export default function InlineTextCell({
  value,
  onCommit,
  placeholder = "—",
  numeric = false,
  maxLength = 60,
  className,
  ariaLabel,
  align = "left",
}: InlineTextCellProps) {
  const [draft, setDraft] = useState(value);
  // Sync when the stored value changes from outside (e.g. auto grading).
  const [synced, setSynced] = useState(value);
  if (synced !== value) {
    setSynced(value);
    setDraft(value);
  }

  const commit = () => {
    const next = draft.trim();
    if (next !== value) onCommit(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") e.currentTarget.blur();
    if (e.key === "Escape") {
      setDraft(value);
      requestAnimationFrame(() => e.currentTarget?.blur());
    }
  };

  return (
    <input
      value={draft}
      aria-label={ariaLabel}
      placeholder={placeholder}
      maxLength={maxLength}
      inputMode={numeric ? "decimal" : undefined}
      onChange={(e) =>
        setDraft(
          numeric ? e.target.value.replace(/[^\d.,-]/g, "") : e.target.value
        )
      }
      onBlur={commit}
      onKeyDown={onKeyDown}
      className={cn(
        "h-8 w-full min-w-0 rounded-md border border-transparent bg-transparent px-2 text-sm text-secondary outline-none transition-colors placeholder:text-secondary-gary/50 hover:border-light-dark focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15",
        align === "center" && "text-center",
        className
      )}
    />
  );
}
