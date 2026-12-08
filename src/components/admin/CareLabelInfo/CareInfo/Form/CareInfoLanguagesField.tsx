"use client";

import { cn } from "@/src/lib/utils";
import { CARE_LANGUAGES, CareLanguage } from "@/src/types/careLabel";
import { Check } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import { CareInfoFormType } from "../Schema";

/** Toggle chips: which languages this care label is written in. */
export default function CareInfoLanguagesField() {
  const { control } = useFormContext<CareInfoFormType>();

  return (
    <Controller
      name="languages"
      control={control}
      render={({ field, fieldState: { error } }) => {
        const picked = (field.value ?? []) as CareLanguage[];
        const toggle = (lang: CareLanguage) =>
          field.onChange(
            picked.includes(lang)
              ? picked.filter((l) => l !== lang)
              : // Keep the master order (German, English, French, …).
                CARE_LANGUAGES.filter((l) => l === lang || picked.includes(l))
          );
        return (
          <div className="space-y-1">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Languages">
              {CARE_LANGUAGES.map((lang) => {
                const on = picked.includes(lang);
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
            </div>
            {error?.message && (
              <p className="text-xs text-rose-600">{error.message}</p>
            )}
          </div>
        );
      }}
    />
  );
}
