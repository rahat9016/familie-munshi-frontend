"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { CARE_PURPOSES, CARE_TYPES, CareType, isExtraCareLanguage } from "@/src/types/careLabel";
import { useFormContext, useWatch } from "react-hook-form";
import { toOptions } from "../../../StyleWorkspace/utils/workspaceUtils";
import ImageDropField from "../../../SizeChart/shared/ImageDropField";
import CareSymbol from "../../shared/CareSymbol";
import { CareInfoFormType } from "../Schema";
import { CareInfoFormProps } from "../types";
import { SYMBOLS } from "../utils/careInfoFormData";
import CareInfoLanguagesField from "./CareInfoLanguagesField";

export default function CareInfoForm({ onSubmit, onCancel, languages: allLanguages, onAddLanguage }: CareInfoFormProps) {
  const methods = useFormContext<CareInfoFormType>();
  const [purpose, careType, symbol, languages] = useWatch({
    control: methods.control,
    name: ["purpose", "careType", "symbol", "languages"],
  });
  const picked = languages ?? [];
  const symbols = SYMBOLS[careType as CareType] ?? [];
  const showIcon = purpose === "Icon" && symbols.length > 0;

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <InputLabel label="Info" required className="text-sm" />
        <ControlledInputField name="name" className="bg-light" placeholder="e.g. Do not bleach" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <InputLabel label="Purpose" required className="text-sm" />
          <ControlledSelectField name="purpose" options={toOptions(CARE_PURPOSES)} className="bg-light" />
        </div>
        <div>
          <InputLabel label="Type" required className="text-sm" />
          <ControlledSelectField name="careType" options={toOptions(CARE_TYPES)} className="bg-light" />
        </div>
      </div>
      {purpose === "Icon" && !symbols.length && (
        <p className="text-xs text-amber-700">Icons exist for Wash, Bleach, Dry, Iron and Dry Clean — pick one of those types.</p>
      )}
      {showIcon && (
        <div>
          <InputLabel label="Icon" className="text-sm" />
          <div className="flex items-center gap-3">
            <ControlledSelectField name="symbol" options={symbols} placeholder="Select icon" className="bg-light" />
            <CareSymbol careType={careType as CareType} symbol={symbol || symbols[0].value} className="size-11 shrink-0 text-secondary" />
          </div>
        </div>
      )}
      <div>
        <InputLabel label="Label Image" className="text-sm" />
        <ImageDropField
          name="image"
          className="h-28"
          maxSide={640}
          hint="Photo / scan of the printed label · PNG, JPG or WEBP"
        />
      </div>
      <div>
        <InputLabel label="Languages" required className="text-sm" />
        <CareInfoLanguagesField languages={allLanguages} onAddLanguage={onAddLanguage} />
      </div>
      {picked.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {picked.includes("German") && (
            <div>
              <InputLabel label="German" className="text-sm" />
              <ControlledInputField name="german" className="bg-light" />
            </div>
          )}
          {picked.includes("English") && (
            <div>
              <InputLabel label="English" className="text-sm" />
              <ControlledInputField name="english" className="bg-light" placeholder="Defaults to Info" />
            </div>
          )}
          {picked.filter(isExtraCareLanguage).map((lang) => (
            <div key={lang}>
              <InputLabel label={lang} className="text-sm" />
              <ControlledInputField name={`translations.${lang}`} className="bg-light" />
            </div>
          ))}
        </div>
      )}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
