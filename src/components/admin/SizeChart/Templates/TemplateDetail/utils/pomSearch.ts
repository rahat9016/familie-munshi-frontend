import { IPom } from "@/src/types/sizeChart";

const byCode = (a: IPom, b: IPom) =>
  a.code.localeCompare(b.code, undefined, { numeric: true });

/** Library POM whose code is exactly what was typed (case and spaces ignored). */
export const exactPom = (poms: IPom[], typed: string) => {
  const code = typed.trim().toLowerCase();
  return code ? poms.find((p) => p.active && p.code.toLowerCase() === code) : undefined;
};

export interface PomSuggestions {
  /** Code or description contains every typed word. */
  matches: IPom[];
  /** Codes just before and after the typed one, when it isn't in the library. */
  nearby: IPom[];
}

/** Suggestions for the POM cell while the user types a code. */
export const suggestPoms = (
  poms: IPom[],
  typed: string,
  limit = 12,
  around = 3
): PomSuggestions => {
  const active = poms.filter((p) => p.active).sort(byCode);
  const query = typed.trim().toLowerCase();
  if (!query) return { matches: active.slice(0, limit), nearby: [] };

  const words = query.split(/\s+/);
  const matches = active
    .filter((p) => {
      const text = `${p.code} ${p.description}`.toLowerCase();
      return words.every((w) => text.includes(w));
    })
    // Codes that start with the typed text come first.
    .sort(
      (a, b) =>
        Number(!a.code.toLowerCase().startsWith(query)) -
          Number(!b.code.toLowerCase().startsWith(query)) || byCode(a, b)
    )
    .slice(0, limit);

  if (exactPom(active, query)) return { matches, nearby: [] };
  // Where the typed code would sit in the sorted list.
  const at = active.findIndex(
    (p) => p.code.localeCompare(query, undefined, { numeric: true }) > 0
  );
  const index = at < 0 ? active.length : at;
  const nearby = active
    .slice(Math.max(0, index - around), index + around)
    .filter((p) => !matches.includes(p));
  return { matches, nearby };
};
