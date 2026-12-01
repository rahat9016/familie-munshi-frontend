import { IInspection } from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";
import { format } from "date-fns";
import { SELECTED_SIZES } from "../../../data/mockWorkspaceData";
import { InspectionFormType } from "../Schema";

export const toFormValues = (): InspectionFormType => ({
  date: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
  inspectedBy: "",
  po: "",
  colorway: "",
  productType: "Final Goods",
  supplier: "Texeurop (BD) Ltd.",
  batch: "Batch 1",
});

export const toInspection = (d: InspectionFormType, articleId: string): IInspection => ({
  id: newLocalId("ins"),
  date: new Date(d.date).toISOString(),
  inspectedBy: d.inspectedBy.trim(),
  articlePoColor: `${articleId}-${d.po}-${d.colorway}`,
  productType: d.productType as IInspection["productType"],
  branch: "Dhaka, BD01",
  supplier: d.supplier,
  colorway: d.colorway,
  sizes: SELECTED_SIZES.join(", "),
  state: "PENDING",
  batch: d.batch,
  washTest: "",
  opticalTest: "",
  msmtTest: "",
  checks: {},
  readyToShip: false,
  bulkAccepted: false,
});

/** All checks passed (or marginal) and none failed → PASSED. */
export const stateFromChecks = (checks: IInspection["checks"], total: number): IInspection["state"] => {
  const values = Object.values(checks).filter(Boolean);
  if (values.includes("Fail")) return "FAILED";
  return values.length === total ? "PASSED" : "PENDING";
};
