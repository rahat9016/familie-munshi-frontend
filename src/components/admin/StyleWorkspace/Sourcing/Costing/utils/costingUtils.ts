import { ISupplier } from "@/src/types/supplier";
import { IMaterialCost, IStyleBom, ISupplierQuote, QuoteState } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { SUPPLIERS } from "../../../data/mockWorkspaceData";
import { QuoteFormType } from "../Schema";

/** Used while Development Playbook → Others has no "Transport Mode" list. */
export const TRANSPORT_MODES = ["L", "S", "A", "SA"];
export const TRANSPORT_MODE_TYPE = "Transport Mode";

export const QUOTE_STATE_LABEL: Record<QuoteState, string> = { DRAFT: "Draft", APPROVED: "Approved", REJECTED: "Reject" };
/** Draft orange, Approved green, Reject red (review 28.12.2026). */
export const QUOTE_STATE_TONE: Record<QuoteState, string> = {
  DRAFT: "bg-orange-500 text-white",
  APPROVED: "bg-emerald-600 text-white",
  REJECTED: "bg-rose-600 text-white",
};
/** Stored states from before Reject existed (e.g. FREEZED) read as Draft. */
export const quoteState = (q: Pick<ISupplierQuote, "state">): QuoteState =>
  (Object.keys(QUOTE_STATE_LABEL) as QuoteState[]).includes(q.state) ? q.state : "DRAFT";
/** An approved quote's cost scenario is read-only. */
export const isQuoteLocked = (q: Pick<ISupplierQuote, "state">) => quoteState(q) === "APPROVED";

/** The style BOM a quote costs: the Imported BOM, else the production one, else the first. */
export const costingBom = (boms: IStyleBom[]) =>
  boms.find((b) => /imported bom/i.test(b.name)) ?? boms.find((b) => b.phase === "Production") ?? boms[0];

const qtyOf = (v: string) => {
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

/**
 * Material cost lines of a quote with the BOM filled in: one line per TDS
 * placement (Key Material, Material Source, Material Description, 1st
 * colorway color and Qty come from the BOM; costs stay the quote's own).
 * Only sections the TDS has are kept; manual lines stay in those sections.
 */
export const bomMaterials = (quote: ISupplierQuote, bom: IStyleBom | undefined, firstColorway: string): IMaterialCost[] => {
  if (!bom) return quote.materials;
  const own = new Map(quote.materials.filter((m) => m.placementId).map((m) => [m.placementId!, m]));
  // Lines saved before the BOM link: their costs carry over by section + key material.
  const legacy = quote.materials.filter((m) => !m.placementId && !m.manual);
  // Same key material first, else the line at the same place in its section.
  const legacyCost = (section: string, key: string, nth: number): Partial<IMaterialCost> => {
    const inSection = legacy.filter((l) => l.section === section);
    const m = inSection.find((l) => l.keyMaterial.trim().toLowerCase() === key.trim().toLowerCase()) ?? inSection[nth];
    return m ? { unitCost: m.unitCost, exchangeRate: m.exchangeRate, wastage: m.wastage, qty: m.qty, cellComments: m.cellComments } : {};
  };
  const fromBom = bom.placements
    .filter((p) => bom.sections.includes(p.section))
    .map((p, i, all): IMaterialCost => {
      const saved = own.get(p.id);
      const nth = all.slice(0, i).filter((x) => x.section === p.section).length;
      const old = legacyCost(p.section, p.keyMaterial, nth);
      const bomQty = qtyOf(p.qty);
      return {
        id: saved?.id ?? `bom-${p.id}`,
        unitCost: 0,
        exchangeRate: 1,
        wastage: 3,
        product: "",
        ...old,
        ...saved,
        placementId: p.id,
        section: p.section,
        keyMaterial: p.keyMaterial,
        materialSource: p.materialSource,
        materialCode: p.materialCode,
        description: p.description,
        color: p.colors[firstColorway] || p.commonColor || "",
        // The BOM's Qty wins; without one the quote's own (typed) Qty is used.
        ...(bomQty > 0 ? { qty: bomQty, qtyFromBom: true } : { qty: saved?.qty ?? old.qty ?? 1, qtyFromBom: false }),
      };
    });
  const manual = quote.materials.filter((m) => m.manual && bom.sections.includes(m.section));
  // Rows dragged on the Cost Scenario keep their saved order; new BOM lines go last.
  const at = new Map(quote.materials.map((m, i) => [m.id, i]));
  return [...fromBom, ...manual]
    .map((m, i) => ({ m, i, saved: at.get(m.id) ?? Infinity }))
    .sort((a, b) => a.saved - b.saved || a.i - b.i)
    .map(({ m }) => m);
};

/** Purchase currency: the one set on the factory's Supplier page. */
export const factoryCurrency = (quote: ISupplierQuote, suppliers: ISupplier[]) => {
  const byName = (name: string) => suppliers.find((s) => s.name.trim().toLowerCase() === name.trim().toLowerCase());
  return (quote.factory && byName(quote.factory)?.currency) || byName(quote.supplier)?.currency || quote.purchaseCurrency;
};

const round = (n: number, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

export const pricePerUnit = (m: IMaterialCost) => round(m.unitCost * m.exchangeRate, 4);
export const qtyUsage = (m: IMaterialCost) => round(m.qty * (1 + m.wastage / 100), 3);
export const materialLineTotal = (m: IMaterialCost) => round(pricePerUnit(m) * qtyUsage(m));

export const costTotals = (q: ISupplierQuote) => {
  const operationTotal = round(q.operations.reduce((s, o) => s + (o.cost || 0), 0));
  const materialTotal = round(q.materials.reduce((s, m) => s + materialLineTotal(m), 0));
  const calculated = round(operationTotal + materialTotal, 2);
  const purchasePrice = q.useOfferedPrice && q.offeredPrice ? q.offeredPrice : calculated;
  const pct = (v: number) => (calculated ? `${round((v / calculated) * 100, 2)}%` : "0%");
  return {
    operationTotal,
    materialTotal,
    calculated,
    purchasePrice,
    operationPct: pct(operationTotal),
    materialPct: pct(materialTotal),
  };
};

export const toFormValues = (q?: ISupplierQuote): QuoteFormType => ({
  supplierRequest: q?.supplierRequest ?? "",
  supplier: q?.supplier ?? "",
  quoteStatus: q?.quoteStatus ?? "Proto",
  offeredPrice: q?.offeredPrice ?? 0,
  colors: q?.colors ? q.colors.split(",").map((c) => c.trim()).filter(Boolean) : [],
  minQtyPerColor: q?.minQtyPerColor ?? 1000,
  minQtyPerOrder: q?.minQtyPerOrder ?? 3000,
  transportMode: q?.transportMode ?? "L",
  plannedHandoverDate: q?.plannedHandoverDate ?? "",
});

export const toQuotePatch = (d: QuoteFormType): Partial<ISupplierQuote> => ({
  supplierRequest: d.supplierRequest,
  supplier: d.supplier,
  supplierId: SUPPLIERS.find((s) => s.name === d.supplier)?.id ?? "",
  quoteStatus: d.quoteStatus as ISupplierQuote["quoteStatus"],
  offeredPrice: Number(d.offeredPrice),
  colors: d.colors.join(", "),
  minQtyPerColor: Number(d.minQtyPerColor),
  minQtyPerOrder: Number(d.minQtyPerOrder),
  transportMode: d.transportMode,
  plannedHandoverDate: d.plannedHandoverDate,
  name: `${d.supplierRequest} - ${d.supplier}`,
});

export const toNewQuote = (d: QuoteFormType, template?: ISupplierQuote): ISupplierQuote => ({
  id: newLocalId("sq"),
  supplierId: "",
  name: "",
  mainClass: template?.mainClass ?? "T-shirts",
  state: "DRAFT",
  calcBlockDateGreige: "",
  calcBlockDateColor: "",
  branch: "Dhaka, BD 01",
  factory: "",
  countryOfOrigin: "",
  shippingPort: "",
  transitDays: 0,
  purchaseCurrency: "US Dollar",
  useOfferedPrice: false,
  priceComment: "",
  operations: template ? structuredClone(template.operations) : [],
  materials: template ? structuredClone(template.materials) : [],
  createdAt: nowIso(),
  supplierRequest: "",
  supplier: "",
  offeredPrice: 0,
  quoteStatus: "Proto",
  colors: "",
  minQtyPerColor: 0,
  minQtyPerOrder: 0,
  transportMode: "L",
  plannedHandoverDate: "",
  ...toQuotePatch(d),
});
