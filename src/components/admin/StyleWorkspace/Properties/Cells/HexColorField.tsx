"use client";

import { isHexColor, normalizeHex } from "@/src/utils/hexColor";
import { useEffect, useRef, useState } from "react";

interface HexColorFieldProps {
  label: string;
  /** "#RRGGBB" or "" (no color). */
  value: string;
  onChange: (hex: string) => void;
}

/** Any color: the browser's color picker or a typed hex code ("#1F2A44"). */
export default function HexColorField({ label, value, onChange }: HexColorFieldProps) {
  const [draft, setDraft] = useState(value);
  const [synced, setSynced] = useState(value);
  if (synced !== value) {
    setSynced(value);
    setDraft(value);
  }

  // Save when the picker closes, not on every move inside it.
  const picker = useRef<HTMLInputElement>(null);
  const save = useRef(onChange);
  useEffect(() => {
    save.current = onChange;
  }, [onChange]);
  useEffect(() => {
    const el = picker.current;
    if (!el) return;
    const commit = () => save.current(el.value.toUpperCase());
    el.addEventListener("change", commit);
    return () => el.removeEventListener("change", commit);
  }, []);

  const commitText = () => {
    const hex = normalizeHex(draft);
    if (hex === null) return setDraft(value);
    setDraft(hex);
    if (hex !== value) onChange(hex);
  };

  return (
    <span className="flex items-center gap-1" title="Own color: pick one or type a hex code">
      <input
        ref={picker}
        type="color"
        aria-label={`${label}: pick a color`}
        value={isHexColor(draft) ? draft : "#FFFFFF"}
        onChange={(e) => setDraft(e.target.value.toUpperCase())}
        className="size-5 cursor-pointer rounded-sm border border-gray-300 bg-white p-0"
      />
      <input
        aria-label={`${label}: hex code`}
        value={draft}
        maxLength={7}
        placeholder="#HEX"
        spellCheck={false}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitText}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setDraft(value);
        }}
        className="h-5 w-[4.6rem] rounded-sm border border-gray-300 bg-white px-1 font-mono text-[10px] uppercase text-secondary outline-none focus:border-primary"
      />
    </span>
  );
}
