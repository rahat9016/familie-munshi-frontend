"use client";

import { cn } from "@/src/lib/utils";
import { KeyboardEvent, useLayoutEffect, useRef, useState } from "react";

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
  /** Long text wraps and the cell (row) grows to show all of it. */
  multiline?: boolean;
  /** Suggestions (id of a <datalist>); single-line only. */
  list?: string;
  /** Show the value but don't allow edits. */
  disabled?: boolean;
}

const BASE =
  "w-full min-w-0 rounded-md border border-transparent bg-transparent px-2 text-sm text-secondary outline-none transition-colors placeholder:text-secondary-gary/50 hover:border-light-dark focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15";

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
  multiline = false,
  list,
  disabled = false,
}: InlineTextCellProps) {
  const [draft, setDraft] = useState(value);
  // Sync when the stored value changes from outside (e.g. auto grading).
  const [synced, setSynced] = useState(value);
  if (synced !== value) {
    setSynced(value);
    setDraft(value);
  }

  const areaRef = useRef<HTMLTextAreaElement>(null);
  // Grow the textarea to fit its text (no inner scrollbar).
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    // Narrowing the column wraps the text onto more lines — refit on width changes.
    let width = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      fit();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [draft, multiline]);

  const commit = () => {
    const next = draft.trim();
    if (next !== value) onCommit(next);
  };

  const onKeyDown = (
    e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    // Shift+Enter keeps a line break in multiline cells.
    if (e.key === "Enter" && !(multiline && e.shiftKey)) {
      e.preventDefault();
      e.currentTarget.blur();
    }
    if (e.key === "Escape") {
      setDraft(value);
      requestAnimationFrame(() => e.currentTarget?.blur());
    }
  };

  const clean = (raw: string) =>
    numeric ? raw.replace(/[^\d.,-]/g, "") : raw;

  if (multiline)
    return (
      <textarea
        ref={areaRef}
        rows={1}
        readOnly={disabled}
        value={draft}
        aria-label={ariaLabel}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => setDraft(clean(e.target.value))}
        onBlur={commit}
        onKeyDown={onKeyDown}
        className={cn(
          BASE,
          "block min-h-8 resize-none overflow-hidden py-1.5 leading-snug whitespace-pre-wrap wrap-break-word",
          align === "center" && "text-center",
          className
        )}
      />
    );

  return (
    <input
      value={draft}
      list={list}
      readOnly={disabled}
      aria-label={ariaLabel}
      placeholder={placeholder}
      maxLength={maxLength}
      inputMode={numeric ? "decimal" : undefined}
      onChange={(e) => setDraft(clean(e.target.value))}
      onBlur={commit}
      onKeyDown={onKeyDown}
      className={cn(BASE, "h-8", align === "center" && "text-center", className)}
    />
  );
}
