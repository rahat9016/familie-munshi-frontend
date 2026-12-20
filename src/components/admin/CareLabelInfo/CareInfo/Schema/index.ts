import { CARE_PURPOSES, CARE_TYPES, DEFAULT_CARE_LANGUAGES } from "@/src/types/careLabel";
import * as Yup from "yup";

const MAX_TEXT = 120;

const translation = () =>
  Yup.string().trim().max(MAX_TEXT, `At most ${MAX_TEXT} characters`).default("");

export const careInfoSchema = Yup.object({
  name: Yup.string().trim().required("Info is required").max(80, "At most 80 characters"),
  purpose: Yup.string().oneOf([...CARE_PURPOSES]).required("Purpose is required"),
  careType: Yup.string().oneOf([...CARE_TYPES]).required("Type is required"),
  symbol: Yup.string().default(""),
  /** Label image (data URL). */
  image: Yup.string().default(""),
  /** Any language names — the chips plus ones added with "+". */
  languages: Yup.array(Yup.string().trim().required())
    .min(1, "Pick at least one language")
    .default([...DEFAULT_CARE_LANGUAGES]),
  german: translation(),
  english: translation(),
  /** Text per extra language, keyed by language name. */
  translations: Yup.mixed<Record<string, string>>()
    .default(() => ({}))
    .test("length", `At most ${MAX_TEXT} characters per language`, (v) =>
      Object.values(v ?? {}).every((t) => (t ?? "").trim().length <= MAX_TEXT)
    ),
});

export type CareInfoFormType = Yup.InferType<typeof careInfoSchema>;
