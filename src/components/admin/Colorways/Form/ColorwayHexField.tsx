import { Input } from "@/src/components/ui/input";
import { HEX_CODE_PATTERN } from "@/src/types/colorway";
import { Controller, useFormContext } from "react-hook-form";
import { ColorwayFormType } from "../Schema";

/**
 * Hex text input + native color picker. The picker only writes when touched,
 * so a colorway without a hex isn't silently saved as black.
 */
export default function ColorwayHexField() {
  const { control } = useFormContext<ColorwayFormType>();

  return (
    <Controller
      name="hexCode"
      control={control}
      render={({ field, fieldState: { error } }) => (
        <div className="flex items-start gap-2">
          <input
            type="color"
            aria-label="Pick color"
            value={HEX_CODE_PATTERN.test(field.value) ? field.value : "#FFFFFF"}
            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
            className="h-10.5 w-12 shrink-0 cursor-pointer rounded-md border border-input bg-white p-1"
          />
          <div className="flex-1">
            <Input
              {...field}
              value={field.value ?? ""}
              placeholder="#RRGGBB"
              className="bg-light"
              error={error?.message}
              showErrorMessage={!!error}
            />
          </div>
        </div>
      )}
    />
  );
}
