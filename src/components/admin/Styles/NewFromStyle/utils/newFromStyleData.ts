import { IArticleItem } from "../../data/mockStyleData";
import { NewFromStyleFormType } from "../Schema";

export const COPY_TEMPLATES = ["1:1 copy", "Basic data only", "Without colorways"];
export const REVISION_BEHAVIORS = ["Copy Phase Current Revisions", "Copy Latest Revisions", "Start New Revisions"];
export const DELIVERY_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const AGENTS = ["Familie Munshi Bangladesh Liaison Office", "Dhaka Sourcing Agent", "None"];

export const GENERAL_DATA = ["AssignedAgents", "Buying Sample Library", "Colorways", "Conversations", "Documents", "Images", "Product Suppliers", "Sales Regions", "Shape", "SKUs", "Team", "Theme", "WBS"];
const GENERAL_DEFAULT = ["AssignedAgents", "Colorways", "Documents", "Images", "Product Suppliers", "Team"];
export const STYLE_DATA = ["3D Developer", "3D Specialist", "Attributentransfer", "Designer", "Graphic Designer", "Inspection Material Class", "Material Program", "Menu Module", "Merchandiser", "Model", "Price Level", "Rec Retail Price", "Shape", "Supplier", "Sustainability", "Technician", "Transport Mode"];
const STYLE_DEFAULT = STYLE_DATA.filter((s) => !["3D Developer", "3D Specialist", "Graphic Designer", "Merchandiser"].includes(s));
export const DATA_SHEETS = ["Artwork", "Care & Composition", "Image Data Sheet", "Size Chart", "Spec Data Sheet", "Style BOM", "Style Review", "Test Run"];
const SHEETS_DEFAULT = ["Image Data Sheet", "Size Chart", "Spec Data Sheet", "Style BOM"];

export const OTHER_SEASONS = ["0000 Dummy", "786 NOOS/Summer", "786 NOOS/Winter", "2027 Main Collection", "2028 Main Collection"];

/** Styles from earlier seasons offered by "Move From". */
export const OTHER_SEASON_STYLES: IArticleItem[] = ["1257825", "1258398", "1258399", "1258400", "1258401", "1260175"].map((style, i) => ({
  style,
  fit: i % 2 ? "Regular" : "Slim",
  image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=200&q=80",
  month: "701",
  retailPrice: "12.99€",
  fob: "140BDT",
  activeColor: "0100",
  sizeRange: "Letter Size",
  fabric: "FA-CK-01",
  fabricDescription: "Single Jersey",
  composition: "100% Cotton",
  promoteStatus: "Concept",
  assignedBranch: "Dhaka",
  packingCode: "EI",
  transportMode: "L",
  supplier: "Square",
  exDelivery: "",
  sustainability: "",
}));

export const colorwaysOf = (a: IArticleItem) => a.activeColor.split(",").map((c) => c.trim()).filter(Boolean);

export const toFormValues = (source: IArticleItem): NewFromStyleFormType => ({
  template: COPY_TEMPLATES[0],
  colorways: colorwaysOf(source),
  sizeChartTemplate: "",
  deliveryMonth: "",
  collectionType: "Main Collection",
  styleSubClass: "",
  carryOver: false,
  autoProtoSr: true,
  autoSmsSr: true,
  autoFfpSr: true,
  supplier: source.supplier,
  assignedAgent: AGENTS[0],
  revisionBehavior: REVISION_BEHAVIORS[0],
  generalData: GENERAL_DEFAULT,
  styleData: STYLE_DEFAULT,
  dataSheets: SHEETS_DEFAULT,
});

/** New article row copying what the user ticked from the source. */
export const toCopiedArticle = (source: IArticleItem, code: string, d: NewFromStyleFormType): IArticleItem => {
  const keepStyle = d.template !== "Basic data only";
  return {
    ...source,
    style: code,
    month: d.deliveryMonth,
    activeColor: d.template === "Without colorways" || !d.generalData.includes("Colorways") ? "" : d.colorways.join(", "),
    supplier: d.styleData.includes("Supplier") ? d.supplier : "",
    transportMode: d.styleData.includes("Transport Mode") ? source.transportMode : "",
    sustainability: d.styleData.includes("Sustainability") ? source.sustainability : "",
    retailPrice: d.styleData.includes("Rec Retail Price") ? source.retailPrice : "",
    fabric: keepStyle ? source.fabric : "",
    fabricDescription: keepStyle ? source.fabricDescription : "",
    composition: keepStyle ? source.composition : "",
    promoteStatus: "Concept",
    exDelivery: "",
  };
};
