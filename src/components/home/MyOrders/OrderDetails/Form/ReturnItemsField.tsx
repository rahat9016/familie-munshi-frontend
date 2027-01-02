"use client";

import { cn } from "@/src/lib/utils";
import { Check } from "lucide-react";
import Image from "next/image";
import { useFormContext, useWatch } from "react-hook-form";
import { ReturnFormType } from "../Schema";
import { ReturnItemsFieldProps } from "../types";

/** Step 1 of RETURN: the order's items; click the ones you send back. */
export default function ReturnItemsField({ choices }: ReturnItemsFieldProps) {
  const { control, setValue, formState } = useFormContext<ReturnFormType>();
  const items = useWatch({ control, name: "items" }) ?? [];
  const picked = (i: number) => items.some((x) => x.lineIndex === i);

  const toggle = (i: number) =>
    setValue("items", picked(i) ? items.filter((x) => x.lineIndex !== i) : [...items, { lineIndex: i, qty: undefined }].sort((a, b) => a.lineIndex - b.lineIndex), {
      shouldValidate: formState.isSubmitted,
    });

  const error = formState.errors.items?.message ?? formState.errors.items?.root?.message;
  return (
    <div className="space-y-2">
      <ul className="space-y-2" data-testid="return-choices">
        {choices.map((c) => {
          const done = c.left === 0;
          const on = picked(c.lineIndex);
          return (
            <li key={c.lineIndex}>
              <button
                type="button"
                data-testid="return-choice"
                aria-pressed={on}
                disabled={done}
                onClick={() => toggle(c.lineIndex)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-md border-2 px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                  on ? "border-amber-400 bg-[#FBE3D6]" : "border-border hover:border-amber-300"
                )}
              >
                <span className={cn("flex size-5 shrink-0 items-center justify-center rounded border", on ? "border-amber-500 bg-amber-400 text-white" : "border-border")}>
                  {on && <Check className="size-3.5" />}
                </span>
                {c.image && (
                  <span className="relative size-11 shrink-0 overflow-hidden rounded bg-gray-100">
                    <Image src={c.image} alt={c.name} fill sizes="44px" className="object-cover" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-sm font-semibold text-foreground">{c.name}</span>
                  {c.sku && <span className="block text-xs text-muted-foreground">{c.sku}</span>}
                </span>
                <span className="shrink-0 text-xs font-semibold text-muted-foreground">
                  {done ? "Returned" : c.left < c.ordered ? `${c.left} of ${c.ordered} left` : `Qty ${c.ordered}`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
