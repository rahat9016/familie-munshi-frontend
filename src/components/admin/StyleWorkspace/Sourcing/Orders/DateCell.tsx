"use client";

/** Inline date picker for a grid cell or a header box. */
export default function DateCell({
  value,
  onChange,
  label,
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  className?: string;
}) {
  return (
    <input
      type="date"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-8 rounded-md border border-transparent bg-transparent px-1 text-xs text-secondary hover:border-light-dark focus:border-primary focus:outline-none ${className}`}
    />
  );
}
