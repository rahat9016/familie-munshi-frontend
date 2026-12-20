import { careTextIn, ICareLabel } from "@/src/types/careLabel";
import { WORLD_LANGUAGES } from "@/src/types/common/language";
import { ICareInLanguage } from "@/src/types/styleProperties";

/** Old BOM values were upper-case ("BENGALI"); map them to the catalog's names. */
const ALIASES: Record<string, string> = { bengali: "Bangla", farsi: "Parsi", persian: "Parsi" };

/** "GERMAN" / "german" → "German", using the care language list first. */
export const languageName = (value: string, known: readonly string[]): string => {
  const v = value.trim();
  const lower = v.toLowerCase();
  const found = [...known, ...WORLD_LANGUAGES].find((l) => l.toLowerCase() === lower);
  if (found) return found;
  if (ALIASES[lower]) return ALIASES[lower];
  return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
};

/**
 * One paragraph per picked language (BOM order, English when none is
 * picked): the labels' texts in that language joined with " · ".
 * Languages none of the labels are written in are left out.
 */
export const careInstructionsOf = (
  labels: ICareLabel[],
  picked: string[],
  known: readonly string[]
): ICareInLanguage[] => {
  const languages = [...new Set((picked.length ? picked : ["English"]).map((l) => languageName(l, known)))];
  return languages.flatMap((language) => {
    const texts = [...new Set(labels.map((l) => careTextIn(l, language).trim()).filter(Boolean))];
    return texts.length ? [{ language, text: texts.join(" · ") }] : [];
  });
};

/** "English: Do not bleach · Hand wash" */
export const careParagraph = (c: ICareInLanguage) => `${c.language}: ${c.text}`;
