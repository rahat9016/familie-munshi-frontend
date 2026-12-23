import { IMaterial } from "@/src/components/admin/Materials/types";
import { BomSection, IBomPlacement, IStyleBom } from "@/src/types/styleWorkspace";
import { ICellComment } from "@/src/types/common/cellComment";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { placement } from "../../../data/mockSpecificationData";

/** Cells that must be filled before a row counts as complete (shown red). */
export const REQUIRED_FIELDS: (keyof IBomPlacement)[] = ["materialCode", "description", "compositionText"];

export const emptyPlacement = (section: BomSection): IBomPlacement => placement({ id: newLocalId("pl"), section });

export const newBom = (name: string, colorways: string[], from?: IStyleBom): IStyleBom => ({
  id: newLocalId("bom"),
  name,
  subtype: "Apparel",
  description: "",
  colorways,
  revision: 1,
  phase: "Sample",
  state: "DRAFT",
  careChecked: false,
  inspectionRelevant: false,
  sections: from?.sections ?? [],
  placements: from ? from.placements.map((p) => ({ ...p, id: newLocalId("pl") })) : [],
  careLabelIds: from?.careLabelIds ?? [],
  compositions: [],
  translations: from?.translations ?? [],
  modifiedAt: nowIso(),
});

/** A material's product suppliers ("A, B" → ["A", "B"]). */
export const suppliersOf = (m: IMaterial) =>
  m.productSuppliers.split(",").map((s) => s.trim()).filter(Boolean);

/** Material Source is stored as "CODE:Supplier". */
export const sourceOf = (code: string, supplier: string) => (supplier ? `${code}:${supplier}` : code);
export const supplierOfSource = (source: string) => {
  const i = source.indexOf(":");
  return i < 0 ? "" : source.slice(i + 1).trim();
};

/** Fill a placement from the material library when its code matches. */
export const fromMaterial = (code: string, materials: IMaterial[]): Partial<IBomPlacement> | null => {
  const m = materials.find((x) => x.code.toLowerCase() === code.trim().toLowerCase());
  if (!m) return null;
  return {
    materialCode: m.code,
    materialClass: m.materialClass,
    description: m.materialDescription || m.material,
    compositionText: m.textComposition || m.composition,
    supplierRefCode: m.defaultSupplierRefCode,
    // One supplier → picked for you; several → pick one in the Material Source cell.
    materialSource: suppliersOf(m).length === 1 ? sourceOf(m.code, suppliersOf(m)[0]) : m.code,
    weight: m.weight,
    weightUnit: m.weightUnit,
    // The product code's Size Unit of Measure; editable here for this style only.
    sizeUnit: m.sizeUnitOfMeasure || m.consumptionUnit,
  };
};

/** BOM colorways a row is used for ("" = all of them). */
export const productColorsOf = (row: IBomPlacement, colorways: string[]) => {
  const picked = row.onlyForProductColors.split(",").map((c) => c.trim()).filter(Boolean);
  return picked.length ? colorways.filter((c) => picked.includes(c)) : colorways;
};

/** Comment map with one cell set (or removed when `comment` is null). */
export const withComment = (
  map: Record<string, ICellComment> | undefined,
  key: string,
  comment: ICellComment | null
) => {
  const next = { ...map };
  if (comment) next[key] = comment;
  else delete next[key];
  return next;
};

/** Move `ids` before / after `targetId`. */
export const moveIds = <T extends { id: string }>(list: T[], ids: string[], targetId: string, after: boolean) => {
  const moving = list.filter((x) => ids.includes(x.id));
  const rest = list.filter((x) => !ids.includes(x.id));
  const at = rest.findIndex((x) => x.id === targetId) + (after ? 1 : 0);
  return [...rest.slice(0, at), ...moving, ...rest.slice(at)];
};

export const STATE_BANNER = { APPROVED: "Approved", FREEZED: "Freezed", DRAFT: "Draft" } as const;
