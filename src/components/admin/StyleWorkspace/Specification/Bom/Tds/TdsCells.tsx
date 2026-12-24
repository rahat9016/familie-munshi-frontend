"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { Checkbox } from "@/src/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { Check, ChevronDown, LucideIcon, Pencil, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export interface ColorOption {
  value: string;
  label: string;
}

export interface PickerSpec {
  /** Button title / tooltip, e.g. "Pick from Colorways". */
  title: string;
  icon: LucideIcon;
  options: ColorOption[];
  /** Shown when there is nothing to pick. */
  empty: string;
}

/** Search box + list in a popover; picking fills the cell. */
function SearchPick({ spec, label, onPick }: { spec: PickerSpec; label: string; onPick: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const Icon = spec.icon;
  const term = q.trim().toLowerCase();
  const shown = term ? spec.options.filter((o) => o.label.toLowerCase().includes(term)) : spec.options;
  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQ("");
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          title={spec.title}
          aria-label={`${spec.title} for ${label}`}
          className="inline-flex size-6 shrink-0 items-center justify-center rounded text-secondary-gary opacity-0 hover:bg-light hover:text-primary focus-visible:opacity-100 group-hover/cell:opacity-100 data-[state=open]:opacity-100"
        >
          <Icon className="size-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 bg-white p-2">
        <p className="mb-1.5 text-[11px] font-semibold text-secondary">{spec.title}</p>
        <div className="relative mb-1.5">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-secondary-gary" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search…"
            aria-label={`Search ${spec.title}`}
            className="h-8 w-full rounded-md border border-light-dark pl-7 pr-2 text-xs outline-none focus:border-primary"
          />
        </div>
        <div className="max-h-64 overflow-y-auto" role="listbox" aria-label={spec.title}>
          {spec.options.length === 0 && <p className="px-2 py-1.5 text-xs text-secondary-gary">{spec.empty}</p>}
          {spec.options.length > 0 && shown.length === 0 && <p className="px-2 py-1.5 text-xs text-secondary-gary">No match.</p>}
          {shown.map((o, i) => (
            <button
              key={`${i}-${o.value}`}
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => {
                onPick(o.value);
                setOpen(false);
                setQ("");
              }}
              className="block w-full rounded px-2 py-1.5 text-left text-xs text-secondary hover:bg-light hover:text-primary"
            >
              {o.label}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Text cell that wraps (the row grows) and can also be filled from search
 * pickers, e.g. Pick from Colorways / Colored Materials (review 21.12.2026).
 */
export function PickTextCell({
  value,
  label,
  pickers,
  suggestions,
  disabled,
  maxLength = 200,
  onCommit,
}: {
  value: string;
  label: string;
  pickers: PickerSpec[];
  /**
   * Listed under the cell while it is being edited, filtered by what is
   * typed (e.g. the material's Colored Materials — review 24.12.26).
   * Free typing still works; picking is optional.
   */
  suggestions?: { title: string; options: ColorOption[] };
  disabled: boolean;
  maxLength?: number;
  onCommit: (value: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = (suggestions?.options ?? []).filter(
    (o) => !q || o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
  );
  const open = editing && !disabled && shown.length > 0;

  return (
    <Popover open={open}>
      <div className="flex items-start gap-0.5">
        <PopoverAnchor asChild>
          <div
            className="min-w-0 flex-1"
            onFocus={() => {
              setEditing(true);
              setQuery("");
            }}
            onBlur={() => setEditing(false)}
            onInput={(e) => setQuery((e.target as HTMLTextAreaElement).value)}
          >
            <InlineTextCell
          multiline
          value={value}
          disabled={disabled}
          placeholder=""
          maxLength={maxLength}
          className="text-xs text-primary"
          ariaLabel={label}
          onCommit={onCommit}
        />
          </div>
        </PopoverAnchor>
        {!disabled && (
          <div className="mt-1 flex shrink-0 flex-col gap-0.5">
            {pickers.map((p) => (
              <SearchPick key={p.title} spec={p} label={label} onPick={onCommit} />
            ))}
          </div>
        )}
      </div>
      <PopoverContent
        align="start"
        className="w-64 bg-white p-1"
        // The cell keeps the focus, so typing keeps filtering.
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-secondary-gary">
          {suggestions?.title}
        </p>
        <div role="listbox" aria-label={`${suggestions?.title} for ${label}`} className="max-h-56 overflow-y-auto">
          {shown.map((o, i) => (
            <button
              key={`${i}-${o.value}`}
              type="button"
              role="option"
              aria-selected={o.value === value}
              // mousedown, so the cell's blur can't come first. Leave the cell
              // (it saves what was typed), then store the pick on top of it.
              onMouseDown={(e) => {
                e.preventDefault();
                (document.activeElement as HTMLElement | null)?.blur();
                setEditing(false);
                onCommit(o.value);
              }}
              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-secondary hover:bg-primary/5"
            >
              <Check className={o.value === value ? "size-3.5 text-primary" : "size-3.5 opacity-0"} />
              <span className="min-w-0 flex-1 truncate">{o.label}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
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
