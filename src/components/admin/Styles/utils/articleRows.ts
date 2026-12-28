import { resolveProperties } from "@/src/components/admin/StyleWorkspace/hooks/useStyleProperties";
import { IStyleWorkspace } from "@/src/components/admin/StyleWorkspace/hooks/useWorkspaceStore";
import { moneyText } from "@/src/components/admin/StyleWorkspace/Properties/utils/money";
import { newImageSet } from "@/src/components/admin/StyleWorkspace/Properties/utils/styleProperties";
import { IStyleProperty } from "@/src/lib/redux/features/styleProperty/stylePropertyTypes";
import { IStyleProperties } from "@/src/types/styleProperties";
import { IArticleItem } from "../data/mockStyleData";
import { NewFromStyleFormType } from "../NewFromStyle/Schema";

const blankRow = (created: IStyleProperty): IArticleItem => ({
  style: created.code,
  fit: "",
  image: "",
  month: created.deliveryMonth,
  retailPrice: "",
  fob: "",
  activeColor: "",
  sizeRange: "",
  fabric: "",
  fabricDescription: "",
  composition: "",
  promoteStatus: "Concept",
  assignedBranch: created.assignedBranchName,
  packingCode: "",
  transportMode: "",
  supplier: created.supplierId,
  exDelivery: "",
  sustainability: "",
  seasonId: created.seasonId,
  categoryId: created.categoryId,
});

const defaultPicture = (p: IStyleProperties) => {
  const [set] = p.imageSets;
  const picture = set?.media.find((m) => m.id === set.defaultId && m.kind === "image") ?? set?.media.find((m) => m.kind === "image");
  return picture?.src ?? "";
};

/** A row of the styles list with what its Properties page says now. */
export const toArticleRow = (demo: IArticleItem | undefined, created: IStyleProperty | undefined, stored?: IStyleWorkspace): IArticleItem | null => {
  const row = demo ?? (created && blankRow(created));
  if (!row) return null;
  // Nobody changed this demo style yet.
  if (!created && !stored) return row;
  const p = resolveProperties(row.style, { properties: stored?.properties ?? {} }, created);
  return {
    ...row,
    fit: p.fit,
    image: defaultPicture(p),
    month: stored?.properties?.promotionalMonth ?? row.month,
    retailPrice: moneyText(p.retailPrice),
    fob: moneyText(p.fob),
    promoteStatus: stored?.promoteStatus ?? row.promoteStatus,
    assignedBranch: p.assignedBranch,
    packingCode: p.packingCode,
    transportMode: p.transportMode,
    supplier: p.supplier,
    sustainability: p.sustainability ? row.sustainability || "Yes" : "",
  };
};

/** Properties of a "New From Style" copy: what was ticked comes along. */
export const toCopiedProperties = (source: IStyleProperties, d: NewFromStyleFormType): Partial<IStyleProperties> => {
  const full = d.template !== "Basic data only";
  const images = d.generalData.includes("Images");
  const colorways = d.template !== "Without colorways" && d.generalData.includes("Colorways");
  return {
    fit: source.fit,
    ...(!d.sizeChartTemplate && { sizeChartTemplate: source.sizeChartTemplate, sizeRangeId: source.sizeRangeId, sizes: source.sizes }),
    supplier: d.styleData.includes("Supplier") ? d.supplier : "",
    packingCode: source.packingCode,
    packingComment: source.packingComment,
    ...(d.styleData.includes("Transport Mode") && { transportMode: source.transportMode }),
    ...(d.styleData.includes("Sustainability") && { sustainability: source.sustainability }),
    ...(d.styleData.includes("Rec Retail Price") && { retailPrice: source.retailPrice }),
    ...(full && {
      fob: source.fob,
      handfeel: source.handfeel,
      fabricStability: source.fabricStability,
      details: source.details,
      customTeamwear: source.customTeamwear,
      rentADress: source.rentADress,
      picks: source.picks,
    }),
    imageSets: images
      ? source.imageSets.map((s) => ({ ...s, discount: "", colorway: colorways && d.colorways.includes(s.colorway) ? s.colorway : "" }))
      : [newImageSet()],
  };
};
