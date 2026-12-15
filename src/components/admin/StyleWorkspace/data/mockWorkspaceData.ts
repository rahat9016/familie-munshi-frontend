import { IIssue, ISample, IStyleReview, IStyleSku } from "@/src/types/styleWorkspace";

const SEED_DATE = "2026-08-18T13:13:00.000Z";

export const DEFAULT_SUPPLIER = "Texeurop (BD) Ltd.";
export const DEFAULT_SUPPLIER_ID = "5003483";

export const SUPPLIERS = [
  { name: "Texeurop (BD) Ltd.", id: "5003483" },
  { name: "Soorty Enterprises (Pvt.) Ltd.", id: "5003501" },
  { name: "Square", id: "5003412" },
  { name: "KS Fashion Co., Ltd.", id: "5005279" },
];

/** Active colorways + selected sizes of the article (Properties page). */
export const ACTIVE_COLORWAYS = ["01D1", "50D1", "59D1", "79D1", "95D1"];
export const SELECTED_SIZES = ["S", "M", "L", "XL", "XXL", "3XL"];

export const EMPLOYEES = [
  "Md Shah Miran Munshi",
  "Abdul Mabud",
  "Mirijam Kuen",
  "Alexander Weise",
  "Devy Rolliyani",
  "Robert Regal",
];

/** Article images from the Properties page — shown as "Item Images". */
export const ARTICLE_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80",
    label: "Technical Drawing - Front/Back (CW5978 / CW0120)",
  },
  {
    src: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80",
    label: "White Mockup Flatlay",
  },
  {
    src: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=600&q=80",
    label: "Navy & White Colorway Set",
  },
];

const sample = (
  articleId: string,
  id: string,
  data: Partial<ISample> & Pick<ISample, "type" | "colorway">
): ISample => ({
  id,
  name: `${data.type} - ${articleId} - ${DEFAULT_SUPPLIER} - ${data.colorway}`,
  supplier: DEFAULT_SUPPLIER,
  supplierId: DEFAULT_SUPPLIER_ID,
  requestStatus: "Requested",
  supplierRequest: "",
  size: "L",
  quantity: 1,
  specialInstructions: "",
  supplierPo: "",
  planHandoverDate: "",
  approvalStatus: "",
  receivedDate: "",
  reviewDate: "",
  responsibleUsers: "",
  createdAt: SEED_DATE,
  ...data,
});

export const seedSamples = (articleId: string): ISample[] => [
  sample(articleId, "smp-1", {
    type: "Salesman Sample",
    colorway: "95D1",
    requestStatus: "Cancelled",
    supplierRequest: "Proto cmt WS with SMS",
    quantity: 15,
    supplierPo: "5010062512",
    planHandoverDate: "2026-06-08",
  }),
  sample(articleId, "smp-2", {
    type: "Salesman Sample",
    colorway: "01D1",
    requestStatus: "Completed",
    supplierRequest: "Proto cmt WS with SMS",
    quantity: 17,
    supplierPo: "5010062581",
    planHandoverDate: "2026-06-08",
    approvalStatus: "Approved",
    receivedDate: "2026-06-19",
    reviewDate: "2026-06-23",
  }),
  sample(articleId, "smp-3", {
    type: "Strike Off",
    colorway: "59D1",
    requestStatus: "Completed",
    supplierRequest: "Master WS with Proto Sample",
    size: "",
    quantity: 2,
    specialInstructions: "Artwork regular size AW-DE-1244676",
    planHandoverDate: "2026-04-08",
  }),
  sample(articleId, "smp-4", {
    type: "Proto Sample",
    colorway: "59D1",
    supplierRequest: "Master WS with Proto Sample",
    quantity: 2,
    specialInstructions: "bigger AW size: please increase width to 300mm",
    planHandoverDate: "2026-04-08",
    approvalStatus: "Approved",
    receivedDate: "2026-04-15",
    reviewDate: "2026-04-22",
  }),
];

export const seedReviews = (): IStyleReview[] => [
  {
    id: "rev-1",
    sampleId: "smp-2",
    name: "Salesman Sample Comment",
    state: "Draft",
    canvas: null,
    createdAt: SEED_DATE,
  },
  {
    id: "rev-2",
    sampleId: "smp-4",
    name: "Proto Sample Comment",
    state: "Draft",
    canvas: null,
    createdAt: SEED_DATE,
  },
];

export const seedIssues = (articleId: string): IIssue[] => [
  {
    id: "iss-1",
    issue: "Design Change",
    owner: "Md Shah Miran Munshi",
    claimSubType: "Claim Folder",
    claimStatus: "Processing",
    productColors: ["59D1"],
    sizes: ["M", "L", "XL"],
    pos: ["4710013102", "4710013100"],
    description: "No rivet at coin pocket & CB belt loop + horizontal stitch removed from 'J' fly",
    claimDecision: "Accepted - Delivery to customer",
    claimClassification: "Trimmings Issues - e.g. button comes off, zipper defects",
    comment: `The mentioned bulk will proceed without rivet & horizontal stitch (${articleId}).`,
    claimedBy: "Designer",
    branch: "Dhaka, BD01",
    supplier: "Texeurop (BD) Ltd.",
    division: "Men",
    season: "2027 Main Collection",
    category: "T-Shirt",
    createdAt: SEED_DATE,
  },
];

/** Total order qty per colorway, in SELECTED_SIZES order. */
const SKU_QTY: Record<string, number[]> = {
  "01D1": [1546, 3469, 5059, 4576, 2845, 1243],
  "50D1": [1592, 3722, 5442, 4979, 3130, 1434],
  "59D1": [1210, 2860, 4120, 3745, 2290, 980],
  "79D1": [1385, 3015, 4480, 4010, 2515, 1105],
  "95D1": [1120, 2640, 3890, 3520, 2140, 915],
};

export const seedSkus = (articleId: string): IStyleSku[] =>
  ACTIVE_COLORWAYS.flatMap((colorway, ci) =>
    SELECTED_SIZES.map((size, si) => {
      const seq = ci * SELECTED_SIZES.length + si + 1;
      const variant = `${articleId}${String(seq).padStart(3, "0")}`;
      return {
        id: `sku-${seq}`,
        active: true,
        styleSku: `${articleId}-${colorway}-${size}`,
        colorway,
        size,
        totalOrderQty: SKU_QTY[colorway]?.[si] ?? 0,
        variantSample: `S${variant}`,
        variantProduction: variant,
        createdAt: "2026-02-27T07:51:00.000Z",
        createdBy: "Mirijam Kuen",
        modifiedAt: "2026-07-23T05:48:00.000Z",
        modifiedBy: "Md Shah Miran Munshi",
      };
    })
  );
