"use client";

import { Checkbox } from "@/src/components/ui/checkbox";
import { Controller, useFormContext } from "react-hook-form";
import { SkuCreateFormType } from "../Schema";
import { allPairs, cellKey, SkuPair, withoutExisting } from "../utils/skuFormData";

const HEAD = "sticky top-0 z-10 border-b border-r border-light-dark bg-light px-3 py-2";

/** Colorway × size grid; cells that already have a SKU stay ticked and locked. */
export default function SkuMatrixField({
  colorways,
  sizes,
  existing,
}: {
  colorways: string[];
  sizes: string[];
  existing: string[];
}) {
  const { control } = useFormContext<SkuCreateFormType>();
  return (
    <Controller
      name="cells"
      control={control}
      render={({ field, fieldState: { error } }) => {
        const ticked = field.value ?? [];

        /** Checkbox for a group of cells; ticked only when every cell is. */
        const groupBox = (pairs: SkuPair[], label: string) => {
          const keys = withoutExisting(pairs, existing).map(cellKey);
          const all = keys.every((k) => ticked.includes(k));
          return (
            <Checkbox
              aria-label={label}
              checked={all}
              disabled={!keys.length}
              onCheckedChange={() => {
                const rest = ticked.filter((k) => !keys.includes(k));
                field.onChange(all ? rest : [...rest, ...keys]);
              }}
            />
          );
        };

        return (
          <div>
            <div className="max-h-80 overflow-auto rounded-md border border-light-dark">
              <table className="w-full border-separate border-spacing-0 text-sm text-secondary">
                <thead>
                  <tr>
                    <th className={`${HEAD} text-left`}>
                      <span className="flex items-center justify-between gap-4">
                        Select All {groupBox(allPairs(colorways, sizes), "Select all")}
                      </span>
                    </th>
                    {sizes.map((size) => (
                      <th key={size} className={`${HEAD} text-center`}>
                        <span className="flex flex-col items-center gap-1.5">
                          {size}
                          {groupBox(allPairs(colorways, [size]), `All colorways in ${size}`)}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {colorways.map((colorway) => (
                    <tr key={colorway}>
                      <th className="border-b border-r border-light-dark bg-light px-3 py-2 text-left">
                        <span className="flex items-center justify-between gap-4">
                          {colorway}
                          {groupBox(allPairs([colorway], sizes), `All sizes of ${colorway}`)}
                        </span>
                      </th>
                      {sizes.map((size) => {
                        const key = cellKey({ colorway, size });
                        const exists = existing.includes(key);
                        return (
                          <td
                            key={size}
                            title={exists ? "This SKU already exists" : undefined}
                            className="border-b border-r border-light-dark px-3 py-2 text-center"
                          >
                            <Checkbox
                              aria-label={`${colorway} ${size}`}
                              checked={exists || ticked.includes(key)}
                              disabled={exists}
                              onCheckedChange={(on) =>
                                field.onChange(on ? [...ticked, key] : ticked.filter((k) => k !== key))
                              }
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {error && <p className="mt-1 pl-2 text-xs text-rose-500">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}
