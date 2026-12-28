"use client";

/** Inline date picker for a grid cell or a header box. */
export default function DateCell({
  value,
  onChange,
  label,
  className = "",
  disabled = false,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <input
      type="date"
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={`h-8 rounded-md border border-transparent bg-transparent px-1 text-xs text-secondary hover:border-light-dark focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:hover:border-transparent ${className}`}
    />
  );
}
