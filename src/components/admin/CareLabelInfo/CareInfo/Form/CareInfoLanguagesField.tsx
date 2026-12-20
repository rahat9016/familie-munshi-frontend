"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";
import { WORLD_LANGUAGES } from "@/src/types/common/language";
import { Check, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { CareInfoFormType } from "../Schema";
import { CareInfoLanguagesFieldProps } from "../types";

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Toggle chips: which languages this care label is written in; "+" adds any world language. */
export default function CareInfoLanguagesField({ languages, onAddLanguage }: CareInfoLanguagesFieldProps) {
  const { control } = useFormContext<CareInfoFormType>();
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState("");

  const q = query.trim();
  const matches = useMemo(
    () =>
      WORLD_LANGUAGES.filter(
        (l) => !languages.some((c) => same(c, l)) && (!q || l.toLowerCase().includes(q.toLowerCase()))
      ).slice(0, 60),
    [languages, q]
  );
  const known = languages.some((c) => same(c, q)) || WORLD_LANGUAGES.some((l) => same(l, q));

  return (
    <Controller
      name="languages"
      control={control}
      render={({ field, fieldState: { error } }) => {
        const picked = field.value ?? [];
        const isOn = (lang: string) => picked.some((p) => same(p, lang));
        // Keep the chip order (German, English, French, …).
        const toggle = (lang: string) =>
          field.onChange(isOn(lang) ? picked.filter((l) => !same(l, lang)) : languages.filter((l) => l === lang || isOn(l)));
        const add = (lang: string) => {
          const name = languages.find((l) => same(l, lang)) ?? lang.trim();
          if (!name) return;
          onAddLanguage(name);
          // The new chip is last in `languages`, so append.
          if (!isOn(name)) field.onChange([...picked, name]);
          setQuery("");
          setAdding(false);
        };
        return (
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Languages">
              {languages.map((lang) => {
                const on = isOn(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(lang)}
                    className={cn(
                      "inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition-colors",
                      on
                        ? "border-primary bg-primary text-white"
                        : "border-light-dark bg-white text-secondary hover:border-primary/60 hover:text-primary"
                    )}
                  >
                    {on && <Check className="size-3" />}
                    {lang}
                  </button>
                );
              })}
              <Popover open={adding} onOpenChange={setAdding}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Add another language"
                    title="Add another language"
                    className="inline-flex size-8 items-center justify-center rounded-full border border-dashed border-primary text-primary hover:bg-primary/10"
                  >
                    <Plus className="size-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-64 bg-white p-2">
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter") return;
                      e.preventDefault();
                      if (matches[0] && !known) add(matches[0]);
                      else if (q) add(matches.find((m) => same(m, q)) ?? q);
                    }}
                    placeholder="Search a language…"
                    aria-label="Search a language"
                    className="h-9 w-full rounded-md border border-light-dark px-2 text-sm outline-none focus:border-primary"
                  />
                  <ul role="listbox" aria-label="World languages" className="mt-1 max-h-56 overflow-y-auto">
                    {q && !known && (
                      <li>
                        <button type="button" onClick={() => add(q)} className="w-full rounded px-2 py-1.5 text-left text-sm text-primary hover:bg-light">
                          + Add “{q}”
                        </button>
                      </li>
                    )}
                    {matches.map((l) => (
                      <li key={l} role="option" aria-selected={false}>
                        <button type="button" onClick={() => add(l)} className="w-full rounded px-2 py-1.5 text-left text-sm text-secondary hover:bg-light">
                          {l}
                        </button>
                      </li>
                    ))}
                    {!matches.length && !q && <li className="px-2 py-1.5 text-xs text-secondary-gary">All languages added</li>}
                  </ul>
                </PopoverContent>
              </Popover>
            </div>
            {error?.message && <p className="text-xs text-rose-600">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}
