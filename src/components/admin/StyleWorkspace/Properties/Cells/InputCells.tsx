"use client";

import { cn } from "@/src/lib/utils";
import { IMoney, MONEY_CURRENCIES, MoneyCurrency } from "@/src/types/styleProperties";
import { useLayoutEffect, useRef, useState } from "react";
import { cleanMoney } from "../utils/money";

const INPUT =
  "w-full rounded bg-transparent px-2 py-1.5 text-xs text-secondary outline-none placeholder:text-secondary-gary/50 hover:bg-black/5 focus:bg-white focus:ring-2 focus:ring-primary/30 read-only:cursor-not-allowed read-only:hover:bg-transparent";

interface TextCellProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

/** Local draft of a box: saved when the box is left; newer saved values win. */
const useDraft = (value: string) => {
  const [draft, setDraft] = useState(value);
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setDraft(value);
  }
  return [draft, setDraft] as const;
};

/** Free text; the box grows with what is written. */
export function TextCell({ label, value, onChange, disabled, placeholder = "Write…", className }: TextCellProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useDraft(value);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    // The same text needs more lines once the box gets narrower.
    let width = el.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (el.offsetWidth === width) return;
      width = el.offsetWidth;
      fit();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [draft]);

  return (
    <textarea
      ref={ref}
      rows={1}
      aria-label={label}
      value={draft}
      readOnly={disabled}
      placeholder={disabled ? "–" : placeholder}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => draft !== value && onChange(draft.trim() ? draft : "")}
      className={cn(INPUT, "block resize-none overflow-hidden", className)}
    />
  );
}

/** Whole numbers only. */
export function NumberCell({ label, value, onChange, disabled }: TextCellProps) {
  const [draft, setDraft] = useDraft(value);
  return (
    <input
      inputMode="numeric"
      aria-label={label}
      value={draft}
      readOnly={disabled}
      placeholder={disabled ? "–" : "0"}
      onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 7))}
      onBlur={() => draft !== value && onChange(draft)}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      className={INPUT}
    />
  );
}

/** Amount with cents + currency. */
export function MoneyCell({ label, value, onChange, disabled }: { label: string; value: IMoney; onChange: (value: IMoney) => void; disabled?: boolean }) {
  const [draft, setDraft] = useDraft(value.amount);
  return (
    <span className="flex items-center gap-1">
      <input
        inputMode="decimal"
        aria-label={label}
        value={draft}
        readOnly={disabled}
        placeholder="0.00"
        onChange={(e) => setDraft(cleanMoney(e.target.value))}
        onBlur={() => draft !== value.amount && onChange({ ...value, amount: draft.replace(/\.$/, "") })}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className={cn(INPUT, "min-w-0 flex-1")}
      />
      <select
        aria-label={`${label} currency`}
        value={value.currency}
        disabled={disabled}
        onChange={(e) => onChange({ ...value, currency: e.target.value as MoneyCurrency })}
        className="h-7 shrink-0 cursor-pointer rounded border border-light-dark bg-white px-1 text-xs text-secondary disabled:cursor-not-allowed"
      >
        {MONEY_CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.symbol} {c.code}
          </option>
        ))}
      </select>
    </span>
  );
}
