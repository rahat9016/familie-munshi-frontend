import { CarePurpose, CareType, ICareLabel } from "@/src/types/careLabel";
import { CareInfoFormType } from "../Schema";

/** Icon variants CareSymbol can draw, per care type. */
export const SYMBOLS: Partial<Record<CareType, { value: string; label: string }[]>> = {
  Wash: [
    { value: "30", label: "30°C" },
    { value: "30-mild", label: "30°C mild" },
    { value: "40", label: "40°C" },
    { value: "60", label: "60°C" },
    { value: "hand", label: "Hand wash" },
    { value: "no", label: "Do not" },
  ],
  Bleach: [
    { value: "any", label: "Any bleach" },
    { value: "oxygen", label: "Oxygen only" },
    { value: "no", label: "Do not" },
  ],
  Dry: [
    { value: "normal", label: "Normal" },
    { value: "mild", label: "Mild" },
    { value: "line", label: "Line dry" },
    { value: "no", label: "Do not" },
  ],
  Iron: [
    { value: "1", label: "Low" },
    { value: "2", label: "Moderate" },
    { value: "3", label: "High" },
    { value: "no", label: "Do not" },
  ],
  "Dry Clean": [
    { value: "P", label: "P" },
    { value: "P-mild", label: "P mild" },
    { value: "F", label: "F" },
    { value: "no", label: "Do not" },
  ],
};

export const toFormValues = (item?: ICareLabel): CareInfoFormType => ({
  name: item?.name ?? "",
  purpose: item?.purpose ?? "Text",
  careType: item?.careType ?? "Wash Text",
  symbol: item?.symbol ?? "",
  german: item?.german ?? "",
  english: item?.english ?? "",
});

export const toCareLabel = (d: CareInfoFormType): Omit<ICareLabel, "id" | "code"> => {
  const purpose = d.purpose as CarePurpose;
  const careType = d.careType as CareType;
  return {
    name: d.name.trim(),
    purpose,
    careType,
    symbol: purpose === "Icon" ? d.symbol || (SYMBOLS[careType]?.[0]?.value ?? "") : "",
    german: d.german.trim(),
    english: d.english.trim() || d.name.trim(),
    active: true,
  };
};
