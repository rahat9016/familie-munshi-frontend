"use client";

import InputLabel from "@/src/components/shared/InputLabel";
import { useGet } from "@/src/hooks/useGet";
import { cn } from "@/src/lib/utils";
import { IProductClassification, IProductClassificationTreeNode } from "@/src/types/productClassification";
import { useController, useFormContext } from "react-hook-form";
import { CLASSIFICATION_LEVELS, StylePropertyFormValues } from "../Schema/stylePropertySchema";

const QUERY_KEY = "product-classifications-nav";
const STALE_TIME = 5 * 60 * 1000;

interface Choice {
  id: string;
  name: string;
  position: number | null;
}

/** Group → Parent Category → Segment → Category → Sub Category; each one fills the next. */
export default function StyleClassificationField() {
  const { control } = useFormContext<StylePropertyFormValues>();
  const { field, fieldState } = useController({ name: "classification", control });
  const picked = field.value ?? [];

  const roots = useGet<IProductClassification[]>("/product-classifications/roots", [QUERY_KEY, "roots"], undefined, { staleTime: STALE_TIME });
  const rootId = picked[0]?.id;
  const tree = useGet<IProductClassificationTreeNode>(
    `/product-classifications/tree/${rootId}`,
    [QUERY_KEY, "tree", rootId ?? ""],
    undefined,
    { enabled: !!rootId, staleTime: STALE_TIME }
  );

  // choices[i] = what can be picked on level i below the picks above it.
  const choices: Choice[][] = [(roots.data?.data ?? []).filter((r) => r.active)];
  let nodes = tree.data?.data?.children ?? [];
  for (let level = 1; level < CLASSIFICATION_LEVELS.length; level++) {
    choices.push(picked.length >= level ? nodes : []);
    nodes = nodes.find((n) => n.id === picked[level]?.id)?.children ?? [];
  }

  const pick = (level: number, id: string) => {
    const choice = choices[level].find((c) => c.id === id);
    field.onChange([
      ...picked.slice(0, level),
      ...(choice ? [{ id: choice.id, name: choice.name, position: choice.position ?? choices[level].indexOf(choice) + 1 }] : []),
    ]);
  };

  const loading = roots.isLoading || tree.isLoading;
  const failed = roots.isError || tree.isError;

  return (
    <fieldset className="space-y-4">
      {CLASSIFICATION_LEVELS.map((label, level) => {
        const ready = picked.length >= level;
        const missing = fieldState.error && picked.length <= level;
        const empty = ready && !loading && !failed && choices[level].length === 0;
        return (
          <div key={label}>
            <InputLabel label={label} required className="text-sm font-semibold text-secondary-dark" />
            <select
              ref={level === 0 ? field.ref : undefined}
              aria-label={label}
              aria-invalid={!!missing}
              value={picked[level]?.id ?? ""}
              disabled={!ready || empty}
              onChange={(e) => pick(level, e.target.value)}
              className={cn(
                "h-10.5 w-full rounded-md border bg-white px-3 text-sm outline-none disabled:opacity-50",
                missing ? "border-rose-500" : "border-input focus:border-[#D9E3E7]",
                !picked[level] && "text-muted-foreground"
              )}
            >
              <option value="">{!ready ? `Pick the ${CLASSIFICATION_LEVELS[level - 1]} first` : loading ? "Loading…" : `Select ${label}`}</option>
              {choices[level].map((c) => (
                <option key={c.id} value={c.id}>{c.position ? `${c.position}. ${c.name}` : c.name}</option>
              ))}
            </select>
            {empty && <p className="mt-1 pl-2 text-xs text-amber-700">There is no {label} here yet. Add it under Categories.</p>}
            {missing && !empty && <p className="mt-1 pl-2 text-xs text-rose-500">{label} is required</p>}
          </div>
        );
      })}
      {failed && <p role="alert" className="pl-2 text-xs text-rose-600">The categories could not be loaded. Please try again.</p>}
    </fieldset>
  );
}
