"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { Checkbox } from "@/src/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { Check, ChevronDown, Palette, Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export interface ColorOption {
  value: string;
  label: string;
}

/** Color cell: type freely, or pick one of the style's colorways. */
export function ColorCell({
  value,
  label,
  options,
  disabled,
  onCommit,
}: {
  value: string;
  label: string;
  options: ColorOption[];
  disabled: boolean;
  onCommit: (value: string) => void;
}) {
  return (
    <div className="flex items-start gap-0.5">
      <div className="min-w-0 flex-1">
        <InlineTextCell
          multiline
          value={value}
          disabled={disabled}
          placeholder=""
          maxLength={200}
          className="text-xs text-primary"
          ariaLabel={label}
          onCommit={onCommit}
        />
      </div>
      {!disabled && options.length > 0 && (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              title="Pick from Colorways"
              aria-label={`Pick a colorway for ${label}`}
              className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded text-secondary-gary opacity-0 hover:bg-light hover:text-primary focus-visible:opacity-100 group-hover/cell:opacity-100"
            >
              <Palette className="size-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto bg-white">
            {options.map((o) => (
              <DropdownMenuItem key={o.value} onSelect={() => onCommit(o.value)} className="text-xs">
                {o.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

/** Material code: link to the material's page (TDS); pencil to change the code. */
export function MaterialCodeCell({
  value,
  href,
  disabled,
  onCommit,
}: {
  value: string;
  /** Material page when the code is in the library. */
  href?: string;
  disabled: boolean;
  onCommit: (value: string) => void;
}) {
  const [editing, setEditing] = useState(!value);
  if (editing || !value) {
    return (
      <InlineTextCell
        value={value}
        list="material-codes"
        disabled={disabled}
        placeholder="Material code"
        maxLength={40}
        className="text-xs text-primary"
        ariaLabel="Material code"
        onCommit={(v) => {
          onCommit(v);
          if (v) setEditing(false);
        }}
      />
    );
  }
  return (
    <span className="flex items-start gap-1">
      {href ? (
        <Link
          href={href}
          title="Open the material (TDS)"
          className="text-xs font-semibold break-words text-primary hover:underline"
        >
          {value}
        </Link>
      ) : (
        <span title="Not in the material library" className="text-xs break-words text-primary">
          {value}
        </span>
      )}
      {!disabled && (
        <button
          type="button"
          title="Change material code"
          aria-label="Change material code"
          onClick={() => setEditing(true)}
          className="inline-flex size-5 shrink-0 items-center justify-center rounded text-secondary-gary opacity-0 hover:text-primary focus-visible:opacity-100 group-hover/cell:opacity-100"
        >
          <Pencil className="size-3" />
        </button>
      )}
    </span>
  );
}

/** Material Source: pick one of the material's suppliers; shown as "CODE : Supplier". */
export function MaterialSourceCell({
  code,
  supplier,
  suppliers,
  disabled,
  onPick,
}: {
  code: string;
  supplier: string;
  suppliers: string[];
  disabled: boolean;
  onPick: (supplier: string) => void;
}) {
  const label = (
    <span className="whitespace-normal break-words">
      {code || "—"}
      {supplier && <span className="text-secondary-gary"> : </span>}
      {supplier && <span className="font-semibold text-primary">{supplier}</span>}
    </span>
  );
  if (!code) return <span className="block px-1 py-1.5 text-xs text-secondary-gary">Pick a material first</span>;
  if (!suppliers.length)
    return <span className="block px-1 py-1.5 text-xs text-secondary" title="No product suppliers on this material">{label}</span>;
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <button
          type="button"
          aria-label={`Material source for ${code}`}
          className="flex w-full items-start justify-between gap-1 rounded px-1 py-1.5 text-left text-xs text-secondary hover:bg-light disabled:hover:bg-transparent"
        >
          {label}
          {!disabled && <ChevronDown className="mt-0.5 size-3 shrink-0 text-secondary-gary" />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-72 min-w-48 overflow-y-auto bg-white">
        {suppliers.map((s) => (
          <DropdownMenuItem key={s} onSelect={() => onPick(s)} className="justify-between gap-3 text-xs">
            {s}
            {s === supplier && <Check className="size-3.5 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Which product colors the row is used for; at least one stays ticked. */
export function ProductColorsCell({
  colorways,
  selected,
  disabled,
  onChange,
}: {
  colorways: string[];
  selected: string[];
  disabled: boolean;
  onChange: (selected: string[]) => void;
}) {
  const toggle = (c: string, on: boolean) => {
    const next = on ? colorways.filter((x) => x === c || selected.includes(x)) : selected.filter((x) => x !== c);
    if (next.length) onChange(next);
  };
  return (
    <Popover>
      <PopoverTrigger asChild disabled={disabled}>
        <button
          type="button"
          aria-label="Only for product colors"
          className="flex w-full items-start justify-between gap-1 rounded px-1 py-1.5 text-left text-xs text-secondary hover:bg-light disabled:hover:bg-transparent"
        >
          <span className="whitespace-normal">{selected.join(", ") || "—"}</span>
          {!disabled && <ChevronDown className="mt-0.5 size-3 shrink-0 text-secondary-gary" />}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-48 bg-white p-2">
        <p className="mb-1 text-[11px] text-secondary-gary">Untick a color to lock its cell in this row.</p>
        {colorways.map((c) => (
          <label key={c} className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-xs hover:bg-light">
            <Checkbox
              checked={selected.includes(c)}
              disabled={selected.length === 1 && selected.includes(c)}
              onCheckedChange={(v) => toggle(c, v === true)}
            />
            {c}
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}
