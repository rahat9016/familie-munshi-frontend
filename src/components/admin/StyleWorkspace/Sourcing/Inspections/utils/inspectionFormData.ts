import { IInspection } from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";
import { format } from "date-fns";
import { SELECTED_SIZES } from "../../../data/mockWorkspaceData";
import { InspectionFormType } from "../Schema";

export const TEST_RESULTS = ["Passed", "Marginal", "Failed"] as const;
export const PRODUCT_TYPES = ["Final Goods", "Inline", "Pre-Production"] as const;
export const INSPECTION_STATES = ["PENDING", "PASSED", "FAILED"] as const;

/** articlePoColor is `${articleId}-${po}-${colorway}`. */
const poOf = (i: IInspection) => {
  const withoutColor = i.articlePoColor.endsWith(`-${i.colorway}`)
    ? i.articlePoColor.slice(0, -(i.colorway.length + 1))
    : i.articlePoColor;
  return withoutColor.slice(withoutColor.lastIndexOf("-") + 1);
};

export const toFormValues = (item?: IInspection): InspectionFormType =>
  item
    ? {
        date: format(new Date(item.date), "yyyy-MM-dd'T'HH:mm"),
        inspectedBy: item.inspectedBy,
        po: poOf(item),
        colorway: item.colorway,
        productType: item.productType,
        branch: item.branch,
        supplier: item.supplier,
        sizes: item.sizes,
        state: item.state,
        batch: item.batch,
        washTest: item.washTest,
        opticalTest: item.opticalTest,
        msmtTest: item.msmtTest,
      }
    : {
        date: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
        inspectedBy: "",
        po: "",
        colorway: "",
        productType: "Final Goods",
        branch: "Dhaka, BD01",
        supplier: "Texeurop (BD) Ltd.",
        sizes: SELECTED_SIZES.join(", "),
        state: "PENDING",
        batch: "Batch 1",
        washTest: "",
        opticalTest: "",
        msmtTest: "",
      };

/** Fields the create/edit form owns. */
export const toInspectionPatch = (d: InspectionFormType, articleId: string) => ({
  date: new Date(d.date).toISOString(),
  inspectedBy: d.inspectedBy.trim(),
  articlePoColor: `${articleId}-${d.po}-${d.colorway}`,
  productType: d.productType as IInspection["productType"],
  branch: d.branch.trim(),
  supplier: d.supplier,
  colorway: d.colorway,
  sizes: d.sizes.trim(),
  state: d.state as IInspection["state"],
  batch: d.batch.trim(),
  washTest: d.washTest,
  opticalTest: d.opticalTest,
  msmtTest: d.msmtTest,
});

export const toInspection = (d: InspectionFormType, articleId: string): IInspection => ({
  id: newLocalId("ins"),
  ...toInspectionPatch(d, articleId),
  checks: {},
  readyToShip: false,
  bulkAccept: "",
  comment: "",
  images: [],
});

/** Any failed check → FAILED; every check answered (Pass/Marginal) → PASSED. */
export const stateFromChecks = (checks: IInspection["checks"], total: number): IInspection["state"] => {
  const values = Object.values(checks).filter(Boolean);
  if (values.includes("Fail")) return "FAILED";
  return values.length === total ? "PASSED" : "PENDING";
};
