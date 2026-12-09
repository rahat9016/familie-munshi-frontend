import { IDataSheetRef, IStyleReview, ISupplierRequest, SrType } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { SupplierRequestFormType } from "../Schema";

export const DISCLAIMER = [
  "The suppliers mentioned in the BOM are to be understood as a possible source of supply and are not mandatory.",
  "The mentioned languages for the Carelabel information in this document are only by way of example.",
  "The corresponding translation requirements can be found in the QGC (Quality Guideline Catalog) under Chapter 5. Labeling.",
];

/** Template a SR type usually starts with. */
export const DEFAULT_TEMPLATE: Record<SrType, string> = {
  Proto: "Master W.S. with Proto",
  SMS: "Proto Comment W.S. with SMS",
  Production: "Production W.S.",
  Deco: "Master WS with No Proto",
  Shooting: "Counter Source",
};

export const toFormValues = (): SupplierRequestFormType => ({
  srType: "Proto",
  template: DEFAULT_TEMPLATE.Proto as SupplierRequestFormType["template"],
  supplier: "Texeurop (BD) Ltd.",
  name: "Sourcing Request",
  requester: "Abdul Mabud",
  dueDate: "",
  recipient: "",
  dataPackageTemplate: "Sourcing Worksheet",
});

/** Data sheets every package starts with, by template. */
const defaultSheets = (template: string, sheets: IDataSheetRef[]) => {
  const production = template.toLowerCase().includes("production");
  return sheets
    .filter((s) => s.type !== "Style Review" && (s.phase === "" || s.phase === (production ? "Production" : "Sample")))
    .map((s) => s.id);
};

export const toSupplierRequest = (d: SupplierRequestFormType, sheets: IDataSheetRef[]): ISupplierRequest => ({
  id: newLocalId("sr"),
  name: d.name.trim(),
  srType: d.srType as SrType,
  template: d.template,
  dataPackageTemplate: d.dataPackageTemplate,
  supplier: d.supplier,
  requester: d.requester,
  recipient: d.recipient,
  dueDate: d.dueDate,
  state: "DRAFT",
  srStatus: "Requested",
  sampleIds: [],
  dataSheetIds: defaultSheets(d.dataPackageTemplate, sheets),
  includeCoverSheet: true,
  coverMessage: "",
  pdf: null,
  stateModifiedAt: nowIso(),
  createdAt: nowIso(),
});

/** Static data sheets + every sample comment (Style Review). */
export const allDataSheets = (base: IDataSheetRef[], reviews: IStyleReview[]): IDataSheetRef[] => [
  ...base,
  ...reviews.map((r) => ({
    id: r.id,
    name: r.name,
    description: "",
    type: "Style Review" as const,
    phase: "" as const,
    state: r.state === "Approved" ? ("APPROVED" as const) : ("DRAFT" as const),
    modifiedAt: r.canvas?.updatedAt ?? r.createdAt,
    modifiedBy: "Md Shah Miran Munshi",
  })),
];
