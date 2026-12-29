/** Textile fibre names (EU Regulation 1007/2011) with their usual short codes. */
const FIBERS: { code: string; en: string; de: string; aliases?: string[] }[] = [
  { code: "CO", en: "Cotton", de: "Baumwolle" },
  { code: "EL", en: "Elastane", de: "Elasthan", aliases: ["EA", "Spandex", "Lycra"] },
  { code: "PES", en: "Polyester", de: "Polyester", aliases: ["PL"] },
  { code: "PA", en: "Polyamide", de: "Polyamid", aliases: ["Nylon"] },
  { code: "CV", en: "Viscose", de: "Viskose", aliases: ["VI", "Rayon"] },
  { code: "WO", en: "Wool", de: "Wolle" },
  { code: "WV", en: "Virgin Wool", de: "Schurwolle" },
  { code: "LI", en: "Linen", de: "Leinen", aliases: ["Flax"] },
  { code: "SE", en: "Silk", de: "Seide" },
  { code: "PAN", en: "Acrylic", de: "Polyacryl", aliases: ["AC", "PC"] },
  { code: "CMD", en: "Modal", de: "Modal", aliases: ["MD"] },
  { code: "CLY", en: "Lyocell", de: "Lyocell", aliases: ["LY", "Tencel"] },
  { code: "CA", en: "Acetate", de: "Acetat" },
  { code: "CTA", en: "Triacetate", de: "Triacetat", aliases: ["TA"] },
  { code: "CUP", en: "Cupro", de: "Cupro" },
  { code: "PP", en: "Polypropylene", de: "Polypropylen" },
  { code: "PU", en: "Polyurethane", de: "Polyurethan" },
  { code: "MTF", en: "Metallic Fibre", de: "Metallfaser", aliases: ["ME", "Metallic"] },
  { code: "WS", en: "Cashmere", de: "Kaschmir" },
  { code: "WM", en: "Mohair", de: "Mohair" },
  { code: "WA", en: "Angora", de: "Angora" },
  { code: "WK", en: "Camel", de: "Kamel" },
  { code: "WP", en: "Alpaca", de: "Alpaka" },
  { code: "WY", en: "Yak", de: "Yak" },
  { code: "HA", en: "Hemp", de: "Hanf" },
  { code: "RA", en: "Ramie", de: "Ramie" },
  { code: "JU", en: "Jute", de: "Jute" },
];

export type FiberLanguage = "code" | "de" | "en";

const fiberOf = (name: string) => {
  const key = name.trim().toLowerCase();
  return FIBERS.find((f) => [f.code, f.en, f.de, ...(f.aliases ?? [])].some((n) => n.toLowerCase() === key));
};

/**
 * "97% Cotton, 3% Elastane" or "97% CO, 3% EL" in short codes, German or English
 * (care label languages of the supplier PDF). Unknown fibres and text without
 * percentages stay as they are.
 */
export const translateComposition = (text: string, to: FiberLanguage) => {
  const parts = [...text.matchAll(/(\d+(?:[.,]\d+)?)\s*%\s*([^\d,/;]+)/g)];
  if (!parts.length) return text;
  return parts
    .map(([, share, name]) => {
      const fiber = fiberOf(name);
      const label = fiber ? (to === "code" ? fiber.code : fiber[to]) : name.trim();
      return `${share}% ${label}`;
    })
    .join(", ");
};
