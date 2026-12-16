"use client";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/src/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { useDebounce } from "@/src/hooks/useDebounce";
import { useInfiniteGet } from "@/src/hooks/useInfiniteGet";
import { cn } from "@/src/lib/utils";
import { Check, Loader2 } from "lucide-react";
import { ReactNode, useState } from "react";
import { OptionCellProps } from "../types";

interface ListProps {
  value: string;
  options: string[];
  clearable: boolean;
  onPick: (value: string) => void;
  /** Server search; without it the list filters itself. */
  search?: { query: string; setQuery: (q: string) => void };
  footer?: ReactNode;
  emptyMessage: string;
  onEnd?: () => void;
}

function OptionList({ value, options, clearable, onPick, search, footer, emptyMessage, onEnd }: ListProps) {
  return (
    <Command shouldFilter={!search}>
      <CommandInput placeholder="Search…" className="h-9" value={search?.query} onValueChange={search?.setQuery} />
      <CommandList
        className="max-h-64"
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) onEnd?.();
        }}
      >
        {!footer && <CommandEmpty>{emptyMessage}</CommandEmpty>}
        <CommandGroup>
          {options.map((option) => (
            <CommandItem key={option} value={option} onSelect={() => onPick(option)}>
              {option}
              {option === value && <Check className="ml-auto size-4 text-primary" />}
            </CommandItem>
          ))}
          {clearable && value && !search?.query && (
            <CommandItem value="clear this box" onSelect={() => onPick("")} className="text-secondary-gary">
              Clear
            </CommandItem>
          )}
        </CommandGroup>
        {footer}
      </CommandList>
    </Command>
  );
}

/** The closed box: its value, and the searchable list on click. */
function OptionBox({ label, value, disabled, hint, children }: Omit<OptionCellProps, "onChange"> & { children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${label}: ${value || "empty"}`}
          title={hint}
          disabled={disabled}
          className={cn(
            "min-h-8 w-full rounded px-2 py-1.5 text-left text-xs transition-colors",
            value ? "text-secondary" : "text-secondary-gary/60",
            disabled ? "cursor-not-allowed" : "cursor-pointer hover:bg-black/5"
          )}
        >
          {value || (disabled ? "–" : "Select")}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 bg-white p-0">
        {children(() => setOpen(false))}
      </PopoverContent>
    </Popover>
  );
}

/** Pick one of a fixed list, with search. */
export default function OptionCell({
  options,
  emptyMessage = "No results found.",
  clearable = true,
  onChange,
  ...box
}: OptionCellProps & { options: readonly string[]; emptyMessage?: string }) {
  return (
    <OptionBox {...box}>
      {(close) => (
        <OptionList
          value={box.value}
          options={[...new Set(options)]}
          clearable={clearable}
          emptyMessage={options.length ? "No results found." : emptyMessage}
          onPick={(v) => {
            onChange(v);
            close();
          }}
        />
      )}
    </OptionBox>
  );
}

interface ApiSource<T> {
  endpoint: string;
  queryKey: string[];
  params?: Record<string, unknown>;
  getName: (item: T) => string;
}

function ApiOptionList<T>({ endpoint, queryKey, params, getName, value, clearable, onPick }: ApiSource<T> & Pick<ListProps, "value" | "clearable" | "onPick">) {
  const [query, setQuery] = useState("");
  const { items, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteGet<T>(endpoint, queryKey, {
    ...params,
    search: useDebounce(query.trim(), 300),
  });
  const busy = isLoading || isFetchingNextPage;
  return (
    <OptionList
      value={value}
      options={[...new Set(items.map(getName))]}
      clearable={clearable}
      onPick={onPick}
      search={{ query, setQuery }}
      emptyMessage="No results found."
      onEnd={() => hasNextPage && !isFetchingNextPage && void fetchNextPage()}
      footer={
        busy ? (
          <p className="flex items-center justify-center gap-2 py-4 text-xs text-secondary-gary">
            <Loader2 className="size-4 animate-spin" /> Loading…
          </p>
        ) : isError ? (
          <p className="px-3 py-4 text-center text-xs text-rose-600">The list could not be loaded.</p>
        ) : undefined
      }
    />
  );
}

/** Pick one entry of an API list (seasons, branches …), searched on the server. */
export function ApiOptionCell<T>({ source, clearable = true, onChange, ...box }: OptionCellProps & { source: ApiSource<T> }) {
  return (
    <OptionBox {...box}>
      {(close) => (
        <ApiOptionList
          {...source}
          value={box.value}
          clearable={clearable}
          onPick={(v) => {
            onChange(v);
            close();
          }}
        />
      )}
    </OptionBox>
  );
}

/** Yes / No. */
export function YesNoCell({ label, value, onChange, disabled, hint }: { label: string; value: boolean; onChange: (value: boolean) => void; disabled?: boolean; hint?: string }) {
  return (
    <span className="relative inline-flex min-h-8 items-center px-2" title={hint}>
      <span
        className={cn(
          "rounded px-2.5 py-0.5 text-xs font-semibold",
          value ? "bg-emerald-100 text-emerald-800" : "bg-light text-secondary-gary"
        )}
      >
        {value ? "Yes" : "No"}
      </span>
      <select
        aria-label={label}
        value={value ? "Yes" : "No"}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value === "Yes")}
        className="absolute inset-0 w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      >
        <option>Yes</option>
        <option>No</option>
      </select>
    </span>
  );
}
