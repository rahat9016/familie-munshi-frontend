import { IMaterial } from "@/src/components/admin/Materials/types";
import { BomSection, IBomPlacement, IStyleBom } from "@/src/types/styleWorkspace";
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
  interfaceTrigger: false,
  sections: from?.sections ?? [],
  placements: from ? from.placements.map((p) => ({ ...p, id: newLocalId("pl") })) : [],
  careLabelIds: from?.careLabelIds ?? [],
  compositions: [],
  translations: from?.translations ?? [],
  modifiedAt: nowIso(),
});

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
    materialSource: m.productSuppliers ? `${m.code}:${m.productSuppliers}` : m.code,
    weight: m.weight,
    weightUnit: m.weightUnit,
    sizeUnit: m.consumptionUnit || m.sizeUnitOfMeasure,
  };
};

export const STATE_BANNER = { APPROVED: "Approved", FREEZED: "Freezed", DRAFT: "Draft" } as const;
