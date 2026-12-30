/** Fibre names in the care label languages (Care Label Info → languages). */
type FiberNames = Record<"English" | "German" | "French" | "Italian" | "Spanish" | "Dutch" | "Polish" | "Czech" | "Danish" | "Swedish", string>;

/** `names` = "English|German|French|Italian|Spanish|Dutch|Polish|Czech|Danish|Swedish". */
const fiber = (code: string, names: string, aliases: string[] = []) => {
  const [English, German, French, Italian, Spanish, Dutch, Polish, Czech, Danish, Swedish] = names.split("|");
  return { code, names: { English, German, French, Italian, Spanish, Dutch, Polish, Czech, Danish, Swedish } as FiberNames, aliases };
};

/** Textile fibre names (EU Regulation 1007/2011) with their usual short codes. */
const FIBERS = [
  fiber("CO", "Cotton|Baumwolle|Coton|Cotone|Algodón|Katoen|Bawełna|Bavlna|Bomuld|Bomull"),
  fiber("EL", "Elastane|Elasthan|Élasthanne|Elastan|Elastano|Elastaan|Elastan|Elastan|Elastan|Elastan", ["EA", "Spandex", "Lycra"]),
  fiber("PES", "Polyester|Polyester|Polyester|Poliestere|Poliéster|Polyester|Poliester|Polyester|Polyester|Polyester", ["PL"]),
  fiber("PA", "Polyamide|Polyamid|Polyamide|Poliammide|Poliamida|Polyamide|Poliamid|Polyamid|Polyamid|Polyamid", ["Nylon"]),
  fiber("CV", "Viscose|Viskose|Viscose|Viscosa|Viscosa|Viscose|Wiskoza|Viskóza|Viskose|Viskos", ["VI", "Rayon"]),
  fiber("WO", "Wool|Wolle|Laine|Lana|Lana|Wol|Wełna|Vlna|Uld|Ull"),
  fiber("WV", "Virgin Wool|Schurwolle|Laine vierge|Lana vergine|Lana virgen|Scheerwol|Żywa wełna|Střižní vlna|Ny uld|Ny ull"),
  fiber("LI", "Linen|Leinen|Lin|Lino|Lino|Linnen|Len|Len|Hør|Lin", ["Flax"]),
  fiber("SE", "Silk|Seide|Soie|Seta|Seda|Zijde|Jedwab|Hedvábí|Silke|Silke"),
  fiber("PAN", "Acrylic|Polyacryl|Acrylique|Acrilico|Acrílico|Acryl|Akryl|Akryl|Akryl|Akryl", ["AC", "PC"]),
  fiber("CMD", "Modal|Modal|Modal|Modal|Modal|Modal|Modal|Modal|Modal|Modal", ["MD"]),
  fiber("CLY", "Lyocell|Lyocell|Lyocell|Lyocell|Lyocell|Lyocell|Liocel|Lyocell|Lyocell|Lyocell", ["LY", "Tencel"]),
  fiber("CA", "Acetate|Acetat|Acétate|Acetato|Acetato|Acetaat|Octan|Acetát|Acetat|Acetat"),
  fiber("CTA", "Triacetate|Triacetat|Triacétate|Triacetato|Triacetato|Triacetaat|Trioctan|Triacetát|Triacetat|Triacetat", ["TA"]),
  fiber("CUP", "Cupro|Cupro|Cupro|Cupro|Cupro|Cupro|Miedziowe|Kupro|Cupro|Cupro"),
  fiber("PP", "Polypropylene|Polypropylen|Polypropylène|Polipropilene|Polipropileno|Polypropyleen|Polipropylen|Polypropylen|Polypropylen|Polypropen"),
  fiber("PU", "Polyurethane|Polyurethan|Polyuréthane|Poliuretano|Poliuretano|Polyurethaan|Poliuretan|Polyuretan|Polyurethan|Polyuretan"),
  fiber("MTF", "Metallic Fibre|Metallfaser|Fibre métallique|Fibra metallica|Fibra metálica|Metaalvezel|Włókno metalowe|Kovové vlákno|Metalfiber|Metallfiber", ["ME", "Metallic"]),
  fiber("WS", "Cashmere|Kaschmir|Cachemire|Cashmere|Cachemira|Kasjmier|Kaszmir|Kašmír|Kashmir|Kashmir"),
  fiber("WM", "Mohair|Mohair|Mohair|Mohair|Mohair|Mohair|Moher|Mohér|Mohair|Mohair"),
  fiber("WA", "Angora|Angora|Angora|Angora|Angora|Angora|Angora|Angora|Angora|Angora"),
  fiber("WK", "Camel|Kamel|Chameau|Cammello|Camello|Kameel|Wielbłąd|Velbloud|Kamel|Kamel"),
  fiber("WP", "Alpaca|Alpaka|Alpaga|Alpaca|Alpaca|Alpaca|Alpaka|Alpaka|Alpaka|Alpacka"),
  fiber("WY", "Yak|Yak|Yack|Yak|Yak|Jak|Jak|Jak|Yak|Jak"),
  fiber("HA", "Hemp|Hanf|Chanvre|Canapa|Cáñamo|Hennep|Konopie|Konopí|Hamp|Hampa"),
  fiber("RA", "Ramie|Ramie|Ramie|Ramié|Ramio|Ramee|Ramia|Ramie|Ramie|Rami"),
  fiber("JU", "Jute|Jute|Jute|Iuta|Yute|Jute|Juta|Juta|Jute|Jute"),
];

/** "code" (CO, EL …) or a language name ("German", "French" …). */
export type FiberLanguage = string;

const fiberOf = (name: string) => {
  const key = name.trim().toLowerCase();
  return FIBERS.find((f) => [f.code, ...Object.values(f.names), ...f.aliases].some((n) => n.toLowerCase() === key));
};

/** The fibre's name in `language`; languages without a list fall back to English. */
const nameIn = (f: (typeof FIBERS)[number], language: FiberLanguage) => {
  if (language === "code") return f.code;
  const key = (Object.keys(f.names) as (keyof FiberNames)[]).find((k) => k.toLowerCase() === language.trim().toLowerCase());
  return f.names[key ?? "English"];
};

/**
 * "97% Cotton, 3% Elastane" as short codes ("97% CO, 3% EL") or in a care label
 * language ("97% Baumwolle, 3% Elasthan"). Unknown fibres and text without
 * percentages stay as they are.
 */
export const translateComposition = (text: string, to: FiberLanguage) => {
  const parts = [...text.matchAll(/(\d+(?:[.,]\d+)?)\s*%\s*([^\d,/;]+)/g)];
  if (!parts.length) return text;
  return parts
    .map(([, share, name]) => {
      const f = fiberOf(name);
      return `${share}% ${f ? nameIn(f, to) : name.trim()}`;
    })
    .join(", ");
};
