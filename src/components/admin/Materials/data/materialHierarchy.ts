/**
 * Centralized Material Type → Material Class → Material Sub Class hierarchy.
 * Every cascading dropdown (create/edit) and the grouped Materials table
 * read from this single source of truth.
 */
export const MATERIAL_TYPES = [
  "Add-Ons",
  "Artwork",
  "Fabric",
  "Filler",
  "Finishing",
  "Interlining",
  "Labelling",
  "Lining",
  "Packing",
  "Padding",
  "Trims",
  "Yarn",
] as const;

export type MaterialType = (typeof MATERIAL_TYPES)[number];

/** Spec: "Task 11th.pdf" p.51–53. An empty list = the class has no sub classes. */
export const materialHierarchy: Record<MaterialType, Record<string, string[]>> = {
  "Add-Ons": {
    "Give Aways": ["Give Aways"],
    Others: ["Others"],
  },
  Artwork: {
    "Artwork Design": ["Artwork Design"],
  },
  Fabric: {
    Woven: ["Plain Weave", "Twill Weave", "Satin Weave", "Dobby", "Jacquard", "Denim", "Other"],
    "Non Woven": [],
    "Circular Knit": ["Fleece", "Jersey", "Interlock", "Rib", "1x1 Rib", "2x2 Rib", "Pique", "Felpa", "Brushed", "Other"],
    "Flat Knit": [],
    Mesh: [],
    "Real Leather": ["Real Leather"],
    "Fake Leather": ["Fake Leather"],
    Insole: ["Textile", "PU", "EVA", "Leather"],
    Outsole: ["PU", "Rubber", "EVA"],
    "Other Fabrics": ["Fake Fur", "Other"],
  },
  Filler: {
    "Yard Goods": ["Synthetic Filler"],
    "Loose Filler": ["Loose Filler"],
    Feather: ["Birds Feather", "Fake Feather"],
  },
  Finishing: {
    "Garment Design": [],
    "Garment Dye": [],
    "Garment Effect": [],
    "Garment Wash": [],
  },
  Interlining: {
    "Woven Interlining": ["Tapes", "Yard Goods"],
    "Circular Knit Interlining": ["Tapes", "Yard Goods"],
    "Non-Woven Interlining": ["Tapes", "Yard Goods"],
  },
  Labelling: {
    "Care Label": ["Care Label", "Special Care Label"],
    "Fit Label": ["Fit Label"],
    "Flag Label": ["Flag Label"],
    Hangtags: ["Hangtags", "Special Hangtags", "Sustainable Hangtags"],
    "Other Labels": ["Other Label", "Leather Label", "Fake Leather Label"],
    "Size Label": ["Size Label"],
    Strings: ["Strings"],
    Sticker: ["Sticker", "Price Sticker", "EAN Sticker"],
    "Woven Labels": ["Flag Label", "Loop Label", "Main Label", "Other Woven Label"],
    "Waistband Tag": ["Waistband Tag"],
    "Pocket Flasher": ["Pocket Flasher"],
  },
  Lining: {
    Woven: ["Plain Weave", "Twill Weave", "Satin Weave", "Jacquard", "Other Lining"],
    "Circular Knit": ["Jersey", "Mesh", "Charmeuse"],
    "Pocket Lining": ["Pocket Lining"],
    "Down Bag": ["Down Bag", "Spun Bonded"],
  },
  Packing: {
    Hanger: ["Hanger"],
    "Poly Bag": ["Poly Bag"],
    Carton: ["Carton"],
    "Packing Accessories": ["Tissue Paper", "Pins + Clips", "Cardboard", "Foam", "Size + Lot Rings"],
    Strings: ["Strings"],
    "Other Packaging": ["Others"],
  },
  Padding: {
    "Loose Filler": ["Synthetic Filler", "Natural Filler", "Other Filler"],
    "Yard Goods": ["Synthetic Filler"],
    "Birds Feather": ["Birds Origin"],
    "Fake Feather": ["Synthetic"],
  },
  Trims: {
    Button: ["Press Button", "Ring Press Button", "Tack Button", "Sew on Button", "Hook & Eye Button", "Eyelet Button", "Covered Button", "Wood Button", "Sustainable Button"],
    Zipper: [
      "Hidden (concealed) Zipper",
      "Closed End Zipper",
      "Zipper with Double Sliders (head to head)",
      "Zipper with Double Sliders (bottom to bottom)",
      "Open End Zipper",
      "Two Way Zipper",
      "Reversible Slider Zipper",
      "Zipper Tape Endless",
    ],
    "Zipper Puller": ["Zipper Puller", "Zipper Puller With Slider"],
    "Zipper Slider": ["Zipper Slider"],
    Rivet: ["Rivet"],
    Eyelet: ["Eyelet"],
    Stopper: ["Stopper"],
    Ending: ["Ending"],
    Chain: ["Chain"],
    Ring: ["Ring"],
    Piping: ["Piping"],
    "Shoulder Pads": ["Shoulder Pads"],
    "Sleeve Filler": ["Sleeve Filler"],
    Patch: ["Woven", "Decorative", "Leather", "Fake Leather", "Plate"],
    Pearls: ["Natural Pearls", "Fake Pearls"],
    Sequins: ["Sequins"],
    Stones: ["Stones"],
    "Other Trims": ["Die Set", "Other Trims"],
    Buckle: ["Buckle"],
    Tape: ["Tape", "Lace Tape"],
    "Rubber Tape": ["Rubber Tape"],
    "Hanger Loop": ["Hanger Loop"],
    Thread: ["Sewing Thread", "Thread"],
    Belts: ["Belts"],
    Studs: ["Studs"],
    Brooch: ["Brooch"],
    Collar: ["Collar"],
    Rib: ["1x1 Rib", "2x2 Rib", "Other Ribs"],
  },
  Yarn: {
    "Flat Knit": [],
    "Circular Knit": [],
    "Spun Yarn": [],
  },
};

/** Two-letter code per material type, e.g. Fabric → "FA". */
export const MATERIAL_TYPE_CODES: Record<string, string> = {
  "Add-Ons": "AD",
  Artwork: "AW",
  Fabric: "FA",
  Filler: "FL",
  Finishing: "FI",
  Interlining: "IN",
  Labelling: "LA",
  Lining: "LI",
  Packing: "PK",
  Padding: "PA",
  Trims: "TR",
  Yarn: "YA",
};

/** Two-letter code per class: initials of two words, else first two letters. */
export const classCode = (name: string) => {
  const words = name.replace(/[^A-Za-z ]+/g, " ").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "XX";
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
};
