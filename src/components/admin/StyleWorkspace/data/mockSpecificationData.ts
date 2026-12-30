import {
  IBomPlacement,
  IImageDataSheet,
  ISpecSheet,
  IStyleBom,
} from "@/src/types/styleWorkspace";
import { ARTICLE_IMAGES } from "./mockWorkspaceData";

const SEED = "2026-08-24T15:55:00.000Z";

export const seedImageSheets = (): IImageDataSheet[] => [
  {
    id: "img-1",
    name: "Image Data Sheet",
    description: "",
    phase: "Sample",
    state: "DRAFT",
    images: ARTICLE_IMAGES.map((i, n) => ({ src: i.src, label: ["Main Sketch", "Front View", "Detail 02"][n] })),
    modifiedAt: "2026-04-27T17:03:00.000Z",
    modifiedBy: "Md Shah Miran Munshi",
  },
];

export const placement = (p: Partial<IBomPlacement> & Pick<IBomPlacement, "id" | "section">): IBomPlacement => ({
  materialClass: "",
  keyMaterial: "",
  materialCode: "",
  materialSource: "",
  supplierRefCode: "",
  description: "",
  compositionText: "",
  weight: "",
  weightUnit: "",
  qty: "0",
  commonSize: "",
  sizeUnit: "",
  usage: "",
  colors: {},
  onlyForProductColors: "",
  trackingChange: true,
  ...p,
});

export const seedBoms = (): IStyleBom[] => [
  {
    id: "bom-1",
    name: "2061396 - Imported BOM",
    subtype: "Apparel",
    description: "",
    colorways: ["57Z5", "53Z3"],
    revision: 5,
    phase: "Production",
    state: "APPROVED",
    careChecked: true,
    inspectionRelevant: true,
    sections: ["Fabric", "Lining", "Interlining"],
    placements: [
      placement({
        id: "pl-1",
        section: "Fabric",
        materialClass: "Woven",
        keyMaterial: "Shell Fabric A",
        materialCode: "FA-WO-1105513",
        materialSource: "FA-WO-1105513:Soorty Enterprises (Pvt.) Ltd.",
        supplierRefCode: "BCI -3327C RF GR S ECO",
        description: "BCI - Dexter retro blue 3327C RF GRS ECO BC / Soorty (79% BCI CO, 20% Recycled CO, 1% EL) Stretchability 20%",
        compositionText: "99% Cotton, 1% Elastane",
        weight: "11.5",
        weightUnit: "oz/yd²",
        sizeUnit: "yd",
        colors: { "57Z5": "57Z5", "53Z3": "53Z3" },
      }),
      placement({
        id: "pl-2",
        section: "Lining",
        materialClass: "Woven",
        materialCode: "LI-WO-1073449",
        materialSource: "LI-WO-1073449:Copen United Limited",
        supplierRefCode: "durable 1",
        description: "Copen, durable 1 encore",
        compositionText: "65% Polyester, 35% Cotton",
        weight: "4.7",
        weightUnit: "oz/yd²",
        sizeUnit: "m",
        usage: "Binding at both sides of the fly",
        colors: { "57Z5": "ecru/natural", "53Z3": "ecru/natural" },
      }),
      placement({
        id: "pl-3",
        section: "Lining",
        materialClass: "Woven",
        keyMaterial: "Pocket Lining",
        materialCode: "LI-WO-1073449",
        materialSource: "LI-WO-1073449:Copen United Limited",
        supplierRefCode: "durable 1",
        description: "Copen, durable 1 encore",
        compositionText: "65% Polyester, 35% Cotton",
        weight: "4.7",
        weightUnit: "oz/yd²",
        sizeUnit: "m",
        usage: "Lining for frontpockets",
        colors: { "57Z5": "ecru/natural", "53Z3": "ecru/natural" },
      }),
      placement({
        id: "pl-4",
        section: "Interlining",
        materialClass: "Woven Interlinings",
        materialCode: "IN-WO-1079122",
        materialSource: "IN-WO-1079122:Freudenberg Vliesstoffe SE & Co. KG",
        supplierRefCode: "ME 8043 E",
        description: "Interlining ME 8043 E/ TA 1564",
        compositionText: "100% Not yet defined",
        sizeUnit: "yd",
        usage: "Interlining Waistband",
        colors: { "57Z5": "as Original", "53Z3": "as Original" },
      }),
    ],
    careLabelIds: ["cl-11", "cl-19", "cl-21", "cl-25", "cl-31", "cl-32", "cl-33", "cl-34", "cl-36"],
    compositions: [
      { placementId: "pl-1", keyMaterial: "Shell fabric (ERP)", compositionText: "99% CO, 1% EL", color: "57Z5" },
    ],
    translations: ["GERMAN", "ENGLISH"],
    modifiedAt: SEED,
    modifiedBy: "Md Shah Miran Munshi",
  },
];

const stitch = (id: string, specItem: string, comments: Record<number, string>) => ({
  id,
  specItem,
  code: "",
  description: "",
  comments: Array.from({ length: 10 }, (_, i) => comments[i] ?? ""),
  testResult: "",
  before: "",
  after: "",
  requirement: "",
  comment: "",
  compleLength: "",
  seamTwisting: "",
});

export const seedSpecSheets = (): ISpecSheet[] => [
  {
    id: "spec-1",
    name: "Stitching Chart",
    specType: "Stitching Item",
    description: "",
    state: "DRAFT",
    inspectionRelevant: false,
    modifiedAt: SEED,
    modifiedBy: "Md Shah Miran Munshi",
    sections: [
      {
        id: "sec-1",
        name: "Stitching Items",
        items: [
          stitch("si-0", "", { 0: "2.0/2.3cm elastic double", 1: "0.8cm elastic single", 2: "0.6cm elastic double on top of the seam", 3: "single stitching, as sketch" }),
          stitch("si-1", "neckline front", { 2: "x" }),
          stitch("si-2", "neckline c.b. / necktape", { 1: "x" }),
          stitch("si-3", "back yoke", { 3: "x" }),
          stitch("si-4", "cuff setting seam", { 2: "x" }),
          stitch("si-5", "bottom hem", { 0: "x" }),
        ],
      },
    ],
  },
];

/** Other styles' BOMs offered by "New from Style BOM". */
export const OTHER_STYLE_BOMS = [
  { style: "2139798", category: "Polo shirts", season: "0008 Spring/Summer", month: "January", division: "Men", supplier: "2139798:EPY Global Private Limited", status: "Production", state: "DRAFT" },
  { style: "2166120", category: "T-shirts", season: "0008 Spring/Summer", month: "February", division: "Women", supplier: "2166120:GMS Composite Knitting Ind. Limited", status: "Production", state: "APPROVED" },
  { style: "2171964", category: "Sweatshirts", season: "0008 Spring/Summer", month: "February", division: "Kids Girl", supplier: "2171964:Amantex Ltd.", status: "Production", state: "DRAFT" },
  { style: "2177168", category: "Polo shirts", season: "2026 Spring/Summer", month: "January", division: "Kids Boys", supplier: "2177168:GMS Composite Knitting Ind. Limited", status: "Production", state: "APPROVED" },
];

export const BOM_TEMPLATES = [
  ["*QSM DENIM", "QS"],
  ["*QSW DENIM", "QS (2024 ->)"],
  ["*QSW DENIM STARTING 2024 --> Special trims", "QS"],
  ["*RLW 360° Denim", ""],
  ["*RLW Denim Fit Label ALL", ""],
  ["*RLW Denim Noos", ""],
  ["*RLW Denim Sustainable Hangtags", ""],
  ["*RLW Denim Trims", ""],
  ["ACC Bags all trims", "RLW ACC BAGS"],
  ["Belt in Polybag", ""],
  ["Black Label Men BOM template", "RLM"],
  ["BLM Label Flatknit Template", ""],
  ["BLM shirts Labelling", ""],
  ["BLW \"Made for outlet\" hangtags", "BLACK LABEL Women"],
].map(([name, description]) => ({ name, description }));

/** Other styles' spec sheets offered by "New from Spec Data Sheet". */
export const OTHER_SPEC_SHEETS = [
  { style: "2064708", name: "Wash Test", specType: "Wash Test" as const, state: "APPROVED", modifiedAt: "2020-09-09T14:49:00.000Z", by: "Ruth Bauer" },
  { style: "2063311", name: "Stitching Item", specType: "Stitching Item" as const, state: "APPROVED", modifiedAt: "2021-03-02T13:52:00.000Z", by: "Lisa Marie Gruentkemeier" },
  { style: "2079954", name: "Stitching Item", specType: "Stitching Item" as const, state: "APPROVED", modifiedAt: "2020-08-28T08:53:00.000Z", by: "Tamara Walther" },
  { style: "2081320", name: "Stitching Item", specType: "Stitching Item" as const, state: "DRAFT", modifiedAt: "", by: "" },
];

export const WASH_TEST_SECTIONS = [
  "MP03 Shrinkage after washing",
  "PP09 Seam twisting",
  "CF02 Colour fastness to washing",
  "CF05 Colour fastness to rubbing - dry",
  "CF06 Colour fastness to rubbing - wet",
  "MP05 Appearance after 1 wash",
  "MP06 Appearance after 5 washes",
  "MP07 Appearance after dry cleaning",
];

export const WASH_SPEC_ITEMS = ["Colour Change", "Evaluation", "Length", "Overall Result", "Requirement", "Sleeve", "Staining", "Width"];
