import {
  IDataSheetRef,
  IStyleReview,
  ISupplierRequest,
  PROMOTE_STATUSES,
  PromoteStatus,
  SrState,
  SrType,
} from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { IStyleWorkspace } from "../../../hooks/useWorkspaceStore";
import { SupplierRequestFormType } from "../Schema";

export const DISCLAIMER = [
  "The suppliers mentioned in the BOM are to be understood as a possible source of supply and are not mandatory.",
  "The mentioned languages for the Carelabel information in this document are only by way of example.",
  "The corresponding translation requirements can be found in the QGC (Quality Guideline Catalog) under Chapter 5. Labeling.",
];

/** Cover sheet disclaimer: edited text, or the default one. */
export const disclaimerOf = (sr: ISupplierRequest) => sr.disclaimer ?? DISCLAIMER.join("\n");

/** Template a SR type usually starts with. */
export const DEFAULT_TEMPLATE: Record<SrType, string> = {
  Proto: "Master W.S. with Proto",
  SMS: "Proto Comment W.S. with SMS",
  Production: "Production W.S.",
  Deco: "Master WS with No Proto",
  Shooting: "Counter Source",
};

/** `supplier` = the style's supplier (Properties page) for a new request. */
export const toFormValues = (item?: ISupplierRequest, supplier = ""): SupplierRequestFormType => ({
  srType: item?.srType ?? "Proto",
  template: (item?.template ?? DEFAULT_TEMPLATE.Proto) as SupplierRequestFormType["template"],
  supplier: item?.supplier ?? supplier,
  name: item?.name ?? "Sourcing Request",
  dueDate: item?.dueDate ?? "",
  dataPackageTemplate: (item?.dataPackageTemplate ?? "Engineering Blueprint") as SupplierRequestFormType["dataPackageTemplate"],
});

/** Data sheets every package starts with, by template. */
const defaultSheets = (template: string, sheets: IDataSheetRef[]) => {
  const production = template.toLowerCase().includes("production");
  return sheets
    .filter((s) => s.type !== "Style Review" && (s.phase === "" || s.phase === (production ? "Production" : "Sample")))
    .map((s) => s.id);
};

export const toSupplierRequest = (
  d: SupplierRequestFormType,
  sheets: IDataSheetRef[],
  promoteStatus: PromoteStatus
): ISupplierRequest => ({
  id: newLocalId("sr"),
  name: d.name.trim(),
  srType: d.srType as SrType,
  template: d.template,
  dataPackageTemplate: d.dataPackageTemplate,
  supplier: d.supplier,
  dueDate: d.dueDate,
  state: "DRAFT",
  srStatus: "Requested",
  sampleIds: [],
  dataSheetIds: defaultSheets(d.dataPackageTemplate, sheets),
  includeCoverSheet: true,
  coverMessage: "",
  pdf: null,
  commentSyncStatus: promoteStatus,
  stateModifiedAt: nowIso(),
  createdAt: nowIso(),
});

/** Edit: the fields of the form; samples, data sheets and PDF stay. */
export const toSupplierRequestPatch = (d: SupplierRequestFormType): Partial<ISupplierRequest> => ({
  name: d.name.trim(),
  srType: d.srType as SrType,
  template: d.template,
  dataPackageTemplate: d.dataPackageTemplate,
  supplier: d.supplier,
  dueDate: d.dueDate,
});

const rank = (s: PromoteStatus | undefined) => PROMOTE_STATUSES.indexOf(s ?? "Concept");

/**
 * State to show: Draft → Issued once a PDF is generated / issued → Complete
 * once the style is promoted past the status it had then.
 */
export const srStateOf = (sr: ISupplierRequest, promoteStatus: PromoteStatus): SrState =>
  sr.state === "ISSUED" && sr.issuedAtStatus && rank(promoteStatus) > rank(sr.issuedAtStatus) ? "COMPLETE" : sr.state;

/** Patch saved when a PDF is generated or issued. */
export const issuedPatch = (promoteStatus: PromoteStatus): Partial<ISupplierRequest> => ({
  state: "ISSUED",
  issuedAtStatus: promoteStatus,
  stateModifiedAt: nowIso(),
});

/**
 * Promoting the style adds its comment sheets (Style Reviews) to the data
 * sheets, after the others. Null = nothing to change.
 */
export const commentSyncPatch = (
  sr: ISupplierRequest,
  reviews: IStyleReview[],
  promoteStatus: PromoteStatus
): Partial<ISupplierRequest> | null => {
  const synced = sr.commentSyncStatus ?? "Concept";
  if (synced === promoteStatus) return null;
  const add = rank(promoteStatus) > rank(synced) ? reviews.map((r) => r.id).filter((id) => !sr.dataSheetIds.includes(id)) : [];
  return { commentSyncStatus: promoteStatus, ...(add.length ? { dataSheetIds: [...sr.dataSheetIds, ...add] } : {}) };
};

/** The request's data sheets in print order (deleted ones dropped). */
export const sheetsOf = (sr: ISupplierRequest, all: IDataSheetRef[]) =>
  sr.dataSheetIds.flatMap((id) => all.filter((d) => d.id === id));

/** After "Select Data Sheets": kept sheets keep their order, new ones go before the comment sheets. */
export const mergeSheetPick = (sr: ISupplierRequest, picked: IDataSheetRef[]) => {
  const ids = picked.map((p) => p.id);
  const kept = sr.dataSheetIds.filter((id) => ids.includes(id));
  const fresh = picked.filter((p) => !kept.includes(p.id));
  const isComment = (id: string) => picked.find((p) => p.id === id)?.type === "Style Review";
  const firstComment = kept.findIndex(isComment);
  const at = firstComment < 0 ? kept.length : firstComment;
  const freshSheets = fresh.filter((p) => p.type !== "Style Review").map((p) => p.id);
  const freshComments = fresh.filter((p) => p.type === "Style Review").map((p) => p.id);
  return [...kept.slice(0, at), ...freshSheets, ...kept.slice(at), ...freshComments];
};

/** How a data sheet prints in the tech pack. */
export const sheetPrintLabel = (d: IDataSheetRef) =>
  d.type === "Style Review" ? "Default-Review (Print on TP)" : "Default-Print on Techpack";

/** Parts of the style a supplier request's data sheets come from. */
export type DataSheetSource = Pick<IStyleWorkspace, "imageSheets" | "specSheets" | "boms" | "sizeCharts" | "reviews">;

const lastNoteAuthor = (r: IStyleReview) =>
  (r.canvas?.pages ?? [])
    .flatMap((p) => p.notes)
    .filter((n) => n.author)
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))[0]?.author ?? "";

/**
 * Everything "Select Data Sheets" offers: the style's own image data sheets,
 * spec data sheets (stitching items, wash tests), BOMs and size charts, then
 * every sample comment. Deleted ones are simply no longer there.
 */
export const workspaceDataSheets = (ws: DataSheetSource): IDataSheetRef[] => [
  ...ws.imageSheets.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    type: "Image Data Sheet" as const,
    phase: s.phase,
    state: s.state,
    modifiedAt: s.modifiedAt,
    modifiedBy: s.modifiedBy,
  })),
  ...ws.specSheets.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description || s.specType,
    type: "Spec Data Sheet" as const,
    phase: "" as const,
    state: s.state,
    modifiedAt: s.modifiedAt,
    modifiedBy: s.modifiedBy,
  })),
  ...ws.boms.map((b) => ({
    id: b.id,
    name: b.name,
    description: b.description,
    type: "Style BOM" as const,
    phase: b.phase,
    state: b.state,
    modifiedAt: b.modifiedAt,
    modifiedBy: b.modifiedBy ?? "",
  })),
  ...ws.sizeCharts.map((c) => ({
    id: c.id,
    name: c.number,
    description: c.info.description,
    type: "Size Chart" as const,
    phase: c.phase,
    state: c.state,
    modifiedAt: c.stateModifiedAt || c.modifiedAt,
    modifiedBy: c.modifiedBy,
  })),
  ...ws.reviews.map((r) => ({
    id: r.id,
    name: r.name,
    description: "",
    type: "Style Review" as const,
    phase: "" as const,
    state: r.state === "Approved" ? ("APPROVED" as const) : ("DRAFT" as const),
    modifiedAt: r.canvas?.updatedAt ?? r.createdAt,
    modifiedBy: lastNoteAuthor(r),
  })),
];
