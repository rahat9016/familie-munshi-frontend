import {
  CARE_LANGUAGES,
  CARE_PURPOSES,
  CARE_TYPES,
  DEFAULT_CARE_LANGUAGES,
  EXTRA_CARE_LANGUAGES,
  ExtraCareLanguage,
} from "@/src/types/careLabel";
import * as Yup from "yup";

const translation = () =>
  Yup.string().trim().max(120, "At most 120 characters").default("");

export const careInfoSchema = Yup.object({
  name: Yup.string().trim().required("Info is required").max(80, "At most 80 characters"),
  purpose: Yup.string().oneOf([...CARE_PURPOSES]).required("Purpose is required"),
  careType: Yup.string().oneOf([...CARE_TYPES]).required("Type is required"),
  symbol: Yup.string().default(""),
  /** Label image (data URL). */
  image: Yup.string().default(""),
  languages: Yup.array(Yup.string().oneOf([...CARE_LANGUAGES]).required())
    .min(1, "Pick at least one language")
    .default([...DEFAULT_CARE_LANGUAGES]),
  german: translation(),
  english: translation(),
  translations: Yup.object(
    Object.fromEntries(EXTRA_CARE_LANGUAGES.map((l) => [l, translation()])) as Record<
      ExtraCareLanguage,
      ReturnType<typeof translation>
    >
  ),
});

export type CareInfoFormType = Yup.InferType<typeof careInfoSchema>;
