"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import InputLabel from "@/src/components/shared/InputLabel";
import { Button } from "@/src/components/ui/button";
import { Ruler } from "lucide-react";
import { useFormContext } from "react-hook-form";
import type { HeightFormType } from "../Schema";
import type { HeightFormProps } from "../types";
import HeightUnitField from "./HeightUnitField";

/** Asks once for the user's height: the scale for the camera size check. */
export default function HeightForm({ onSubmit, onCancel }: HeightFormProps) {
  const methods = useFormContext<HeightFormType>();
  const unit = methods.watch("unit");

  return (
    <form
      data-testid="height-form"
      onSubmit={methods.handleSubmit(onSubmit)}
      className="rounded-xl border border-border bg-card p-3"
    >
      <div className="flex items-start gap-2">
        <Ruler size={18} className="mt-0.5 shrink-0 text-primary" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">Find my size</p>
          <p className="text-xs text-muted-foreground">
            Enter your height, then stand head to feet in the camera. We pick your size automatically.
          </p>
        </div>
        <HeightUnitField />
      </div>

      <div className="mt-3 flex flex-wrap items-end gap-2">
        {unit === "cm" ? (
          <div className="w-32">
            <InputLabel label="Height (cm)" className="text-xs" />
            <ControlledInputField name="cm" type="number" placeholder="e.g. 170" />
          </div>
        ) : (
          <>
            <div className="w-24">
              <InputLabel label="Feet" className="text-xs" />
              <ControlledInputField name="feet" type="number" placeholder="5" />
            </div>
            <div className="w-24">
              <InputLabel label="Inches" className="text-xs" />
              <ControlledInputField name="inches" type="number" placeholder="7" />
            </div>
          </>
        )}
        <Button type="submit" className="h-10 cursor-pointer">
          Save height
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" className="h-10 cursor-pointer" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">Saved only on this device.</p>
    </form>
  );
}
