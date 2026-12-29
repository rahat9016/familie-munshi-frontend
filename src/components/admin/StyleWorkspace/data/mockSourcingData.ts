import {
  IDataSheetRef,
  IInspection,
  IMaterialCost,
  IOperationCost,
  ISalesContract,
  ISupplierPo,
  ISupplierQuote,
  ISupplierRequest,
} from "@/src/types/styleWorkspace";

const SEED = "2026-08-18T13:13:00.000Z";

const ops = (): IOperationCost[] => [
  { id: "op-1", name: "Labor", description: "", cost: 4 },
  { id: "op-2", name: "Surcharge", description: "", cost: 0.45 },
];

const mat = (
  id: string,
  section: IMaterialCost["section"],
  product: string,
  description: string,
  unitCost: number,
  qty: number,
  extra: Partial<IMaterialCost> = {}
): IMaterialCost => ({
  id,
  section,
  keyMaterial: "",
  product,
  description,
  color: "",
  unitCost,
  exchangeRate: 1,
  qty,
  wastage: 3,
  ...extra,
});

const materials = (): IMaterialCost[] => [
  mat("m-1", "Fabric", "FA-WO-1105513", "BCI - Dexter retro blue 3327C RF GRS ECO BC / Soorty", 3.9, 1.7, { keyMaterial: "Shell fabric (ERP)" }),
  mat("m-2", "Lining", "LI-WO-1073449", "Copen, durable 1 encore", 1.8, 0.3, { color: "ecru/natural" }),
  mat("m-3", "Interlining", "IN-WO-1079122", "Interlining ME 8043 E/ TA 1564", 0.25, 1, { color: "as Original" }),
  mat("m-4", "Trim", "TR-TH-1000447", "Dummy material from local supplier", 1.0, 2),
  mat("m-5", "Labelling", "LA-HT-1211339", "Insert BETTER COTTON - Mainlabel 2022", 0.0343, 1),
  mat("m-6", "Labelling", "LA-HT-1211103", "Sample hangtag - Red Label", 0.027, 1),
  mat("m-7", "Finishing", "3019", "normal washed", 1.5, 1, { color: "yes" }),
];

const quote = (id: string, data: Partial<ISupplierQuote>): ISupplierQuote => ({
  id,
  name: "",
  supplierRequest: "",
  supplier: "Texeurop (BD) Ltd.",
  supplierId: "5003483",
  offeredPrice: 0,
  quoteStatus: "Proto",
  colors: "",
  mainClass: "T-shirts",
  state: "DRAFT",
  minQtyPerColor: 1000,
  minQtyPerOrder: 3000,
  transportMode: "L",
  plannedHandoverDate: "",
  calcBlockDateGreige: "",
  calcBlockDateColor: "",
  branch: "Dhaka, BD 01",
  factory: "Soorty Enterprises (Pvt.) Limited Unit 10",
  countryOfOrigin: "Pakistan",
  shippingPort: "Pakistan",
  transitDays: 51,
  purchaseCurrency: "US Dollar",
  useOfferedPrice: false,
  priceComment: "",
  operations: ops(),
  materials: materials(),
  createdAt: SEED,
  ...data,
});

export const seedQuotes = (articleId: string): ISupplierQuote[] => [
  quote("sq-1", {
    name: `${articleId} - Texeurop (BD) Ltd. - SMS`,
    supplierRequest: "Proto cmt WS with SMS",
    quoteStatus: "SMS",
    state: "APPROVED",
    plannedHandoverDate: "2026-11-01",
    calcBlockDateGreige: "2026-09-01",
    calcBlockDateColor: "2026-09-01",
  }),
  quote("sq-2", {
    name: "Master WS with Proto Sample - Texeurop (BD) Ltd",
    supplierRequest: "Master WS with Proto Sample",
    offeredPrice: 16.3,
    quoteStatus: "Proto",
    state: "APPROVED",
    priceComment: "FOB- $15.20/pc (57Z5), $16.00/pc (53Z3). Fabric MOQ- 7500",
    plannedHandoverDate: "2026-10-25",
    calcBlockDateGreige: "2026-08-26",
    calcBlockDateColor: "2026-08-26",
  }),
  quote("sq-3", {
    name: "Texeurop (BD) Ltd - Final Order",
    supplierRequest: "Production Techpack(TP)",
    quoteStatus: "Final Order",
    minQtyPerColor: 0,
    minQtyPerOrder: 0,
    plannedHandoverDate: "2026-12-30",
    calcBlockDateGreige: "2026-12-30",
    calcBlockDateColor: "2026-12-30",
  }),
];

const po = (po: string, orderQty: number): ISupplierPo => ({
  id: `po-${po}`,
  po,
  targetDate: "",
  confirmedDate: "",
  actualTa: "",
  orderQty,
  orderExtension: 0,
});

export const seedPos = (): ISupplierPo[] => [
  po("4710013102", 3000),
  po("4710013100", 3000),
  po("4710013098", 7000),
  po("4710013097", 7454),
  po("4710013101", 7502),
  po("4810119073", 42997),
  po("4710013105", 8000),
  po("4710013106", 7000),
  po("4710013103", 8502),
  po("4810119075", 15732),
  po("4810119072", 1766),
  po("5010062584", 17),
  po("5010062583", 17),
  po("5010062581", 17),
];

export const seedDataSheets = (articleId: string): IDataSheetRef[] => [
  { id: "ds-img", name: "Image Data Sheet", description: "", type: "Image Data Sheet", phase: "Sample", state: "DRAFT", modifiedAt: "2026-04-21T15:10:00.000Z", modifiedBy: "Alexander Weise" },
  { id: "ds-stitch", name: `${articleId} Stitching`, description: "Stitching Item", type: "Spec Data Sheet", phase: "", state: "APPROVED", modifiedAt: "2026-04-21T14:42:00.000Z", modifiedBy: "Alexander Weise" },
  { id: "ds-bom-s", name: "BOM", description: "", type: "Style BOM", phase: "Sample", state: "APPROVED", modifiedAt: "2026-04-21T15:11:00.000Z", modifiedBy: "Alexander Weise" },
  { id: "ds-bom-p", name: "2061396 - Imported BOM", description: "", type: "Style BOM", phase: "Production", state: "APPROVED", modifiedAt: "2026-07-05T00:36:00.000Z", modifiedBy: "Md Shah Miran Munshi" },
  { id: "ds-sc-1", name: `${articleId}-01`, description: "Big Size - Sweat Jacket", type: "Size Chart", phase: "Sample", state: "APPROVED", modifiedAt: "2026-04-21T15:10:00.000Z", modifiedBy: "Alexander Weise" },
  { id: "ds-sc-2", name: `${articleId}-02`, description: "Big Size - Sweatshirt", type: "Size Chart", phase: "Production", state: "DRAFT", modifiedAt: "", modifiedBy: "" },
];

const sr = (id: string, data: Partial<ISupplierRequest>): ISupplierRequest => ({
  id,
  name: "",
  srType: "Proto",
  template: "Master W.S. with Proto",
  dataPackageTemplate: "Full Worksheet - Sample Pantone",
  supplier: "Texeurop (BD) Ltd.",
  dueDate: "",
  state: "DRAFT",
  srStatus: "Completed",
  sampleIds: [],
  dataSheetIds: [],
  includeCoverSheet: true,
  coverMessage: "",
  pdf: null,
  stateModifiedAt: SEED,
  createdAt: SEED,
  ...data,
});

export const seedSupplierRequests = (): ISupplierRequest[] => [
  sr("sr-1", { name: "Master WS with Proto Sample", sampleIds: ["smp-4"], dataSheetIds: ["ds-img", "ds-bom-s"] }),
  sr("sr-2", {
    name: "Proto cmt WS with SMS",
    srType: "SMS",
    template: "Proto Comment W.S. with SMS",
    state: "ISSUED",
    sampleIds: ["smp-1", "smp-2"],
    dataSheetIds: ["ds-img", "ds-bom-s", "ds-sc-1"],
  }),
  sr("sr-3", {
    name: "Production Techpack(TP)",
    srType: "Production",
    template: "Production W.S.",
    dataPackageTemplate: "Full Worksheet - Production Pantone",
    state: "ISSUED",
    srStatus: "Requested",
    dataSheetIds: ["ds-img", "ds-stitch", "ds-bom-p", "ds-sc-1"],
  }),
];

export const seedSalesContract = (): ISalesContract => ({
  poNumber: "4810115926",
  poDate: "2026-04-13",
  specialTerms: "",
  unitPrice: 4.95,
  handoverDate: "2026-07-24",
  shipmentMode: "SEA",
  pdf: null,
});

export const seedInspections = (articleId: string): IInspection[] => [
  {
    id: "ins-1",
    date: "2026-09-30T15:04:00.000Z",
    inspectedBy: "Ghulam Mustafa Rana",
    articlePoColor: `${articleId}-4810008802-53Z3`,
    productType: "Final Goods",
    branch: "Dhaka, BD01",
    supplier: "Soorty Enterprises (Pvt.) Ltd.",
    colorway: "53Z3",
    sizes: "S, M, L, XL, XXL, 3XL",
    state: "PASSED",
    batch: "Batch 1",
    washTest: "",
    opticalTest: "Marginal",
    msmtTest: "Marginal",
    checks: {
      "Fabric Quality": "Pass",
      "Sewing Quality": "Pass",
      Workmanship: "Pass",
      "Print/Embroidery": "Pass",
      "Artwork Placement": "Pass",
      Trims: "Pass",
      "Color/Washing": "Pass",
      "Ironing/ Cleanliness": "Marginal",
      "Folding/Packaging": "Pass",
    },
    readyToShip: true,
    bulkAccept: "",
    comment: "",
  },
  {
    id: "ins-2",
    date: "2026-10-02T09:30:00.000Z",
    inspectedBy: "Ghulam Mustafa Rana",
    articlePoColor: `${articleId}-4810008802-57Z5`,
    productType: "Final Goods",
    branch: "Dhaka, BD01",
    supplier: "Soorty Enterprises (Pvt.) Ltd.",
    colorway: "57Z5",
    sizes: "S, M, L, XL, XXL, 3XL",
    state: "FAILED",
    batch: "Batch 1",
    washTest: "Passed",
    opticalTest: "",
    msmtTest: "Failed",
    checks: {
      "Fabric Quality": "Pass",
      "Sewing Quality": "Marginal",
      Workmanship: "Pass",
      "Artwork Placement": "Fail",
      Trims: "Pass",
    },
    readyToShip: false,
    bulkAccept: "",
    comment: "Back pocket placement 1 cm too low on sizes XL–3XL; re-check after rework.",
  },
];
