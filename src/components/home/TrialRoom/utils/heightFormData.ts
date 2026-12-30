import type { HeightFormType } from "../Schema";
import { feetToCm, HEIGHT_RANGE_CM } from "./bodySize";

/** localStorage key of the user's height (cm); stays on this device. */
export const HEIGHT_STORAGE_KEY = "trialRoom.heightCm";

export const toHeightFormValues = (heightCm?: number): HeightFormType => ({
  unit: "cm",
  cm: heightCm,
  feet: undefined,
  inches: undefined,
});

export const toHeightCm = (values: HeightFormType): number =>
  values.unit === "ft" ? feetToCm(values.feet ?? 0, values.inches ?? 0) : Math.round(values.cm ?? 0);

const inRange = (cm: number) => cm >= HEIGHT_RANGE_CM.min && cm <= HEIGHT_RANGE_CM.max;

export function readSavedHeight(): number | undefined {
  if (typeof window === "undefined") return undefined;
  const cm = Number(window.localStorage.getItem(HEIGHT_STORAGE_KEY));
  return inRange(cm) ? cm : undefined;
}

export function saveHeight(cm: number) {
  if (inRange(cm)) window.localStorage.setItem(HEIGHT_STORAGE_KEY, String(cm));
}
