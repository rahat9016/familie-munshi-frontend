import { IMaterialCost, ISupplierQuote } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { SUPPLIERS } from "../../../data/mockWorkspaceData";
import { QuoteFormType } from "../Schema";

export const TRANSPORT_MODES = ["L", "S", "A", "SA"];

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
  supplier: q?.supplier ?? SUPPLIERS[0].name,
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
